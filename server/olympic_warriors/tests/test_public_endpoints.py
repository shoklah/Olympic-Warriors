import re

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient, APITestCase

from olympic_warriors.models import Discipline, Edition
from olympic_warriors.tests.test_permissions import PUBLIC, routes
from olympic_warriors.tests.test_profiles import DisciplinesSetup


class TestPublicEndpoints(APITestCase):
    """
    Editions and disciplines are decorated with AllowAny and must be readable
    without a token, despite the global staff-only default.
    """

    def setUp(self):
        self.client = APIClient()  # no credentials on purpose
        self.edition = Edition.objects.create(
            year=2022,
            host="Qatar",
            start_date="2022-11-21",
            end_date="2022-12-18",
            is_active=True,
        )
        self.discipline = Discipline.objects.create(
            name="Fair",
            edition=self.edition,
            pairing_system=Discipline.PairingSystem.NONE,
        )

    def test_get_editions_unauthenticated(self):
        response = self.client.get("/editions/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_get_edition_unauthenticated(self):
        response = self.client.get(f"/edition/{self.edition.id}/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["year"], 2022)

    def test_get_disciplines_unauthenticated(self):
        response = self.client.get("/disciplines/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_get_discipline_unauthenticated(self):
        response = self.client.get(f"/discipline/{self.discipline.id}/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["name"], "Fair")

    def test_get_disciplines_by_edition_unauthenticated(self):
        response = self.client.get(f"/disciplines/{self.edition.id}/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)


# The registration CSV of an edition (names, emails, skill self-ratings) is stored under this
# folder and must never be named by a public payload: whoever has the path can try to fetch it.
FORM_NAME = "registration_forms/inscriptions-demo.csv"
LEAKS = ("registration_form", "registration_forms/")

# Every key of a public edition row, the front's (+layout.server.js) among them. Adding one is a
# deliberate change to PublicEditionSerializer and here.
PUBLIC_EDITION_FIELDS = {
    "id",
    "year",
    "host",
    "start_date",
    "end_date",
    "photos_url",
    "dates_confirmed",
    "registration_opens",
    "registration_closes",
    "registration_intro_fr",
    "registration_intro_en",
    "skills_month_fr",
    "skills_month_en",
    "is_active",
}


def attach_form(*editions):
    """Give each edition a stored registration form, through update() so Edition.save()
    does not import it; the field only needs a name to be serialised."""
    Edition.objects.filter(pk__in=[edition.pk for edition in editions]).update(
        registration_form=FORM_NAME
    )


class TestPublicEditionPayloads(APITestCase):
    """/editions/ and /edition/<id>/ serialise an allowlist: never the registration form."""

    def setUp(self):
        self.client = APIClient()
        self.edition = Edition.objects.create(
            year=2026,
            host="Paris",
            start_date="2026-09-22",
            end_date="2026-09-30",
            registration_opens="2026-06-01",
            registration_closes="2026-09-15",
        )
        attach_form(self.edition)

    def assertPublic(self, response):
        self.assertEqual(response.status_code, 200)
        text = response.content.decode()
        for leak in LEAKS:
            self.assertNotIn(leak, text)

    def test_the_list_hides_the_registration_form(self):
        response = self.client.get("/editions/")

        self.assertPublic(response)
        (row,) = response.json()
        self.assertEqual(set(row), PUBLIC_EDITION_FIELDS)
        self.assertEqual(
            {key: row[key] for key in ("id", "year", "host", "photos_url", "start_date")},
            {
                "id": self.edition.id,
                "year": 2026,
                "host": "Paris",
                "photos_url": None,
                "start_date": "2026-09-22",
            },
        )
        self.assertEqual(
            (row["registration_opens"], row["registration_closes"]), ("2026-06-01", "2026-09-15")
        )

    def test_the_detail_hides_the_registration_form(self):
        response = self.client.get(f"/edition/{self.edition.id}/")

        self.assertPublic(response)
        self.assertEqual(set(response.json()), PUBLIC_EDITION_FIELDS)
        self.assertEqual(response.json()["year"], 2026)

    def test_a_staff_token_gets_no_more(self):
        staff = User.objects.create_user(username="staff", password="x", is_staff=True)
        self.client.force_authenticate(staff)

        self.assertPublic(self.client.get("/editions/"))
        self.assertPublic(self.client.get(f"/edition/{self.edition.id}/"))

    def test_an_inactive_edition_is_not_found(self):
        Edition.objects.filter(pk=self.edition.pk).update(is_active=False)

        self.assertEqual(self.client.get(f"/edition/{self.edition.id}/").status_code, 404)
        self.assertEqual(self.client.get("/editions/").json(), [])


class TestNoPublicRouteNamesTheRegistrationForm(DisciplinesSetup, TestCase):
    """The guard: walk every public route of urls.py with editions that hold a registration
    form, and look for the field or its folder in the 200 bodies. A public view that
    serialises an Edition with every field fails here, whatever its shape."""

    # Public routes that take no ids of this world: the schema, the login, the link pages.
    SKIPPED = ("api/", "auth/", "claim/", "password-reset")

    def setUp(self):
        super().setUp()
        attach_form(self.y2024, self.y2025, self.y2026)
        self.ids = {
            "edition_id": self.y2024.id,
            "year": self.y2024.year,
            "discipline_id": self.relay2024.id,
            "user_id": self.ana.pk,
        }

    def url(self, route):
        return "/" + re.sub(r"<(?:\w+:)?(\w+)>", lambda m: str(self.ids[m.group(1)]), route)

    def test_every_public_route_hides_the_registration_form(self):
        walked = 0
        for route, _, _, _ in routes():
            if route not in PUBLIC or route.startswith(self.SKIPPED):
                continue
            walked += 1
            response = APIClient().get(self.url(route))
            with self.subTest(route=route):
                self.assertEqual(response.status_code, 200)
                text = response.content.decode()
                for leak in LEAKS:
                    self.assertNotIn(leak, text)
        self.assertGreaterEqual(walked, 10)
