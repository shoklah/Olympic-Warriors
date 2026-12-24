"""
Serializers for the Olympic Warriors app
"""

from rest_framework import serializers
from django.contrib.auth.models import User
from django.db.models import Prefetch
from drf_spectacular.utils import extend_schema_field
from olympic_warriors.models import (
    Player,
    Edition,
    Team,
    Discipline,
    PlayerRating,
    Game,
    GameEvent,
    TeamSportRound,
    TeamResult,
    BlindtestRound,
    BlindtestGuess,
    ResultTypes,
)
from .anonymity import shown_names
from .avatars import small_photo_url
from .badges import SHOWCASE_SIZE
from .standings import compute_standings


class UserSerializer(serializers.ModelSerializer):
    """
    User serializer
    """

    class Meta:
        """
        Meta class
        """

        model = User
        fields = ("id", "username", "first_name", "last_name", "email", "is_staff")
        read_only_fields = ("is_staff",)
        
class PlayerSerializer(serializers.ModelSerializer):
    """
    Player serializer
    """

    first_name = serializers.CharField(source="user.first_name")
    last_name = serializers.CharField(source="user.last_name")

    class Meta:
        """
        Meta class
        """

        model = Player
        fields = (
            "id",
            "edition",
            "rating",
            "first_name",
            "last_name",
            "team",
            "is_active",
        )


class PublicEditionSerializer(serializers.ModelSerializer):
    """
    An edition as anyone may read it (/editions/, /edition/<id>/): an explicit allowlist, so a
    new field stays private until listed here. Never `registration_form`, whose path names the
    registration CSV (names, emails, skill self-ratings).
    """

    class Meta:
        """
        Meta class
        """

        model = Edition
        fields = (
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
        )


class TeamSerializer(serializers.ModelSerializer):
    """
    Team serializer
    """

    total_points = serializers.ReadOnlyField()
    ranking = serializers.ReadOnlyField()
    players = serializers.SerializerMethodField()

    class Meta:
        """
        Meta class
        """

        model = Team
        fields = "__all__"

    @extend_schema_field(PlayerSerializer(many=True))
    def get_players(self, obj):
        """
        Get players for a team
        """
        players = Player.objects.filter(team=obj)
        return PlayerSerializer(players, many=True).data


class DisciplineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Discipline
        fields = "__all__"


class PlayerRatingSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(source="player.user.first_name")
    last_name = serializers.CharField(source="player.user.last_name")

    class Meta:
        model = PlayerRating
        fields = "__all__"


class RevealGameScoresMixin:
    """
    Nulls score1 and score2 while the game's discipline is not revealed, unless
    context["staff"] is set. Every game serializer mixes it in, so no endpoint shows a
    score the summary hides. Serialise games with their discipline selected.
    """

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not instance.discipline.reveal_score and not self.context.get("staff"):
            data["score1"] = None
            data["score2"] = None
        return data


class GameSerializer(RevealGameScoresMixin, serializers.ModelSerializer):
    """A game. The scores are null until its discipline is revealed, except for staff."""

    score1 = serializers.IntegerField(read_only=True, allow_null=True)
    score2 = serializers.IntegerField(read_only=True, allow_null=True)

    class Meta:
        model = Game
        fields = "__all__"


class GameEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = GameEvent
        fields = "__all__"


class TeamSportRoundSerializer(serializers.ModelSerializer):
    games = serializers.SerializerMethodField()

    class Meta:
        model = TeamSportRound
        fields = "__all__"

    @extend_schema_field(GameSerializer(many=True))
    def get_games(self, obj):
        games = Game.objects.filter(round=obj, is_active=True).select_related("discipline")
        return GameSerializer(games, many=True, context=self.context).data


class BlindtestGuessSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlindtestGuess
        fields = "__all__"


class BlindtestGuessUpdateSerializer(serializers.Serializer):
    artist = serializers.CharField(max_length=255, required=True, allow_blank=True)
    song = serializers.CharField(max_length=255, required=True, allow_blank=True)


class BlindtestRoundSerializer(serializers.ModelSerializer):
    guesses = serializers.SerializerMethodField()

    class Meta:
        model = BlindtestRound
        fields = "__all__"

    @extend_schema_field(BlindtestGuessSerializer(many=True))
    def get_guesses(self, obj):
        guesses = BlindtestGuess.objects.filter(blindtest_round=obj)
        return BlindtestGuessSerializer(guesses, many=True).data


# A person's photo and showcase: the public payloads and /me/ share them.


class PhotoSerializer(serializers.Serializer):
    """A person's photo: the site-relative URLs of its two WebP squares
    (avatars.photo_urls), under MEDIA_URL (/media/avatars/...)."""

    large = serializers.CharField(help_text="512 px, the profile header")
    small = serializers.CharField(help_text="128 px, everywhere else")


class ShowcaseBadgeSerializer(serializers.Serializer):
    """One badge of a showcase, drawn like its collection slot's medallion (see
    badges.showcase)."""

    code = serializers.CharField()
    tier = serializers.IntegerField(help_text="0 untiered, 1 to 3 (bronze, silver, gold)")
    discipline = serializers.CharField(
        allow_null=True,
        help_text=(
            "The database Discipline.name for a badge judged per discipline (specialist, "
            "master, unbeaten, perfect-run, steamroller), else null"
        ),
    )


class ShowcaseSerializer(serializers.Serializer):
    """The badges a profile shows (badges.showcase): the pins still earned, in the person's
    order, or the rarest earned badges when `auto`."""

    auto = serializers.BooleanField(help_text="No pin still earned: the rarest badges")
    badges = ShowcaseBadgeSerializer(many=True, help_text=f"At most {SHOWCASE_SIZE}, in the order shown")


# Edition summary: everything the public front needs for one edition in one payload.


class SummaryEditionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Edition
        fields = ("id", "year", "host", "start_date", "end_date", "photos_url", "dates_confirmed")


class SummaryDisciplineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Discipline
        fields = ("id", "name", "result_type", "reveal_score", "pairing_system")


class SummaryPlayerSerializer(serializers.ModelSerializer):
    """A roster line: the Player id, the user id (the profile link), the names and the
    small photo. EditionSummarySerializer joins each user's profile row into the players
    query, so the photo costs no query."""

    first_name = serializers.SerializerMethodField()
    last_name = serializers.SerializerMethodField()
    photo = serializers.SerializerMethodField()

    class Meta:
        model = Player
        fields = ("id", "user", "first_name", "last_name", "photo")

    def get_first_name(self, obj) -> str:
        """The user's first name, or the anonymous one."""
        return shown_names(obj.user)[0]

    def get_last_name(self, obj) -> str:
        """The user's last name, or the anonymous one."""
        return shown_names(obj.user)[1]

    @extend_schema_field(serializers.CharField(allow_null=True, help_text="128 px, or null"))
    def get_photo(self, obj):
        """The small URL, or None without a profile row or a photo."""
        return small_photo_url(getattr(obj.user, "profile", None))


class SummaryTeamSerializer(serializers.ModelSerializer):
    """
    A team's summary row. `ranking` and `total_points` come from the edition standings
    computed once by EditionSummarySerializer and handed in through context["standings"],
    instead of each team recomputing them. Both are null in a manual edition without a
    rank for this team (ranking) or for every team (total_points).
    """

    ranking = serializers.SerializerMethodField()
    total_points = serializers.SerializerMethodField()
    players = serializers.SerializerMethodField()

    class Meta:
        model = Team
        fields = ("id", "name", "ranking", "total_points", "players")

    @extend_schema_field(serializers.IntegerField(allow_null=True))
    def get_ranking(self, obj):
        return self.context["standings"].team(obj.id).ranking

    @extend_schema_field(serializers.IntegerField(allow_null=True))
    def get_total_points(self, obj):
        return self.context["standings"].team(obj.id).total_points

    @extend_schema_field(SummaryPlayerSerializer(many=True))
    def get_players(self, obj):
        return SummaryPlayerSerializer(obj.active_players, many=True).data


class SummaryResultSerializer(serializers.ModelSerializer):
    """
    A team's result in a discipline, its standing read from context["standings"] (see
    _standing). The ranking fields are null while the discipline's reveal_score is off,
    or while the result itself has no score yet for its type (see _hidden): the summary
    is public and must not leak a standing early, nor 500 on a NULL score. With
    context["staff"] the stored points and time stay visible so an organiser can check
    and edit them; the ranking stays hidden for staff too until the discipline is
    revealed. Serialise results with their discipline selected.
    """

    result_type = serializers.ReadOnlyField()
    ranking = serializers.SerializerMethodField()
    points_difference = serializers.SerializerMethodField()
    global_points = serializers.SerializerMethodField()

    def _standing(self, obj):
        """
        The result's standing: from context["standings"] inside the summary; computed
        once per edition and memoised on this serializer otherwise (the organiser score
        endpoints serialise a single row without context).
        """
        standings = self.context.get("standings")
        if standings is None:
            cache = self.__dict__.setdefault("_standings_cache", {})
            edition_id = obj.discipline.edition_id
            if edition_id not in cache:
                cache[edition_id] = compute_standings(obj.discipline.edition)
            standings = cache[edition_id]
        return standings.result(obj.id)

    @staticmethod
    def _hidden(obj):
        """Whether the result's standing is withheld: not revealed, or no score yet."""
        missing_score = (
            (obj.result_type == ResultTypes.POINTS and obj.points is None)
            or (obj.result_type == ResultTypes.TIME and obj.time is None)
            or obj.result_type == ResultTypes.NONE
            or not obj.result_type
        )
        return not obj.discipline.reveal_score or missing_score

    @extend_schema_field(serializers.IntegerField(allow_null=True))
    def get_ranking(self, obj):
        return None if self._hidden(obj) else self._standing(obj).ranking

    @extend_schema_field(serializers.IntegerField(allow_null=True))
    def get_points_difference(self, obj):
        return None if self._hidden(obj) else self._standing(obj).points_difference

    @extend_schema_field(serializers.IntegerField(allow_null=True))
    def get_global_points(self, obj):
        return None if self._hidden(obj) else self._standing(obj).global_points

    class Meta:
        model = TeamResult
        fields = (
            "id",
            "team",
            "discipline",
            "result_type",
            "ranking",
            "points",
            "time",
            "points_difference",
            "global_points",
        )

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if self._hidden(instance) and not self.context.get("staff"):
            data["points"] = None
            data["time"] = None
        return data


class TeamResultSerializer(SummaryResultSerializer):
    """The summary's result row, plus the team's name and the active flag."""

    team_name = serializers.CharField(source="team.name", read_only=True)

    class Meta(SummaryResultSerializer.Meta):
        fields = SummaryResultSerializer.Meta.fields + ("team_name", "is_active")


class SummaryRoundSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeamSportRound
        fields = ("id", "discipline", "order", "is_over")


class SummaryGameSerializer(RevealGameScoresMixin, serializers.ModelSerializer):
    """
    A scheduled game. Pairings, referee and the played flag are always visible;
    the scores are null while the discipline's reveal_score is off, unless
    context["staff"] is set (RevealGameScoresMixin).
    """

    score1 = serializers.IntegerField(read_only=True, allow_null=True)
    score2 = serializers.IntegerField(read_only=True, allow_null=True)

    class Meta:
        model = Game
        fields = (
            "id",
            "discipline",
            "round",
            "team1",
            "team2",
            "referees",
            "is_played",
            "score1",
            "score2",
        )


class EditionSummarySerializer(serializers.Serializer):
    """
    Serialize an Edition into {edition, disciplines, teams, results, rounds, games},
    active rows only.
    """

    edition = SummaryEditionSerializer()
    disciplines = SummaryDisciplineSerializer(many=True)
    teams = SummaryTeamSerializer(many=True)
    results = SummaryResultSerializer(many=True)
    rounds = SummaryRoundSerializer(many=True)
    games = SummaryGameSerializer(many=True)

    def to_representation(self, instance):
        disciplines = Discipline.objects.filter(edition=instance, is_active=True).order_by("id")
        teams = list(
            Team.objects.filter(edition=instance, is_active=True)
            .order_by("name")
            .prefetch_related(
                Prefetch(
                    "player_set",
                    queryset=Player.objects.filter(is_active=True, edition=instance)
                    .select_related("user__profile")  # the photo, joined: no query more
                    .order_by("user__last_name", "user__first_name"),
                    to_attr="active_players",
                )
            )
        )
        standings = compute_standings(instance)
        results = (
            TeamResult.objects.filter(
                discipline__edition=instance,
                discipline__is_active=True,
                team__is_active=True,
                is_active=True,
            )
            .select_related("discipline", "team")
            .order_by("id")
        )
        rounds = TeamSportRound.objects.filter(
            discipline__edition=instance, discipline__is_active=True, is_active=True
        ).order_by("discipline_id", "order")
        games = (
            Game.objects.filter(
                discipline__edition=instance,
                discipline__is_active=True,
                round__is_active=True,
                is_active=True,
            )
            .select_related("discipline", "round")
            .order_by("discipline_id", "round__order", "id")
        )
        staff_context = {"staff": bool(self.context.get("staff")), "standings": standings}
        return {
            "edition": SummaryEditionSerializer(instance).data,
            "disciplines": SummaryDisciplineSerializer(disciplines, many=True).data,
            "teams": SummaryTeamSerializer(
                teams, many=True, context={"standings": standings}
            ).data,
            "results": SummaryResultSerializer(results, many=True, context=staff_context).data,
            "rounds": SummaryRoundSerializer(rounds, many=True).data,
            "games": SummaryGameSerializer(games, many=True, context=staff_context).data,
        }


class GameScoreSerializer(serializers.Serializer):
    """The organiser sheet: both scores and the played flag, all required."""

    score1 = serializers.IntegerField(min_value=0, max_value=99999)
    score2 = serializers.IntegerField(min_value=0, max_value=99999)
    is_played = serializers.BooleanField()


class ResultValueSerializer(serializers.Serializer):
    """
    One of `points` (integer, 0 or more) or `time` ("mm:ss", minutes may exceed 59); null
    clears the value. The view decides which field the discipline accepts.
    """

    points = serializers.IntegerField(min_value=0, max_value=99999, allow_null=True, required=False)
    time = serializers.RegexField(r"^\d{1,3}:[0-5]\d$", allow_null=True, required=False)


class RevealSerializer(serializers.Serializer):
    reveal_score = serializers.BooleanField()


class ProfileTeamSerializer(serializers.Serializer):
    """A participation's team."""

    id = serializers.IntegerField()
    name = serializers.CharField()


class ProfileEditionSerializer(serializers.Serializer):
    """
    One edition of a profile (a Participation); rank is null until the edition is over,
    and whenever the team has no rank (see profiles.Participation).
    """

    year = serializers.IntegerField()
    team = serializers.SerializerMethodField()
    rank = serializers.IntegerField(allow_null=True)
    teams = serializers.IntegerField()
    finished = serializers.BooleanField()

    @extend_schema_field(ProfileTeamSerializer(allow_null=True))
    def get_team(self, obj):
        if obj.team_id is None:
            return None
        return {"id": obj.team_id, "name": obj.team_name}


class PlaceSerializer(serializers.Serializer):
    """A year and the team's rank that year: one counted edition on the leaderboard
    (LeaderboardRowSerializer.places), or one discipline place on a profile
    (DisciplinePlacesSerializer.places)."""

    year = serializers.IntegerField()
    rank = serializers.IntegerField()


class LatestPlaceSerializer(serializers.Serializer):
    """The newest of a person's places in a discipline: its edition's year and the
    Discipline row of that edition, whose page holds the discipline's all-time table."""

    year = serializers.IntegerField()
    discipline = serializers.IntegerField(source="discipline_id")


class DisciplinePlacesSerializer(serializers.Serializer):
    """A person's places in one discipline across editions, best first (see
    profiles.DisciplinePlaces), with the discipline's shared position among the
    person's own disciplines. `name` is the database Discipline.name, untranslated:
    the front is responsible for mapping it to a display name."""

    name = serializers.CharField()
    position = serializers.IntegerField()
    places = PlaceSerializer(many=True)
    latest = LatestPlaceSerializer()


class DisciplineAllTimeRowSerializer(serializers.Serializer):
    """
    A person in a discipline's all-time table (a profiles.DisciplineRow): their places
    there, best first, and their shared position.
    Public: names only, never the username (the login name) nor the email.
    """

    id = serializers.IntegerField(source="user_id", help_text="The user id, not a Player id")
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    position = serializers.IntegerField()
    places = PlaceSerializer(many=True, help_text="Best rank first")


class DisciplineAllTimeSerializer(serializers.Serializer):
    """A discipline's all-time table (a profiles.DisciplineTable). `name` is the database
    Discipline.name, untranslated."""

    name = serializers.CharField()
    years = serializers.ListField(
        child=serializers.IntegerField(), help_text="The years that give a place, oldest first"
    )
    players = DisciplineAllTimeRowSerializer(source="rows", many=True)


class HeldEditionSerializer(serializers.Serializer):
    """An edition that held a discipline: its year and the Discipline row of that edition,
    whose page holds the discipline's all-time table."""

    year = serializers.IntegerField()
    discipline = serializers.IntegerField(source="discipline_id")


class HeldDisciplineSerializer(serializers.Serializer):
    """A discipline held by at least one active edition (a profiles.HeldDiscipline). `name`
    is the database Discipline.name, untranslated."""

    name = serializers.CharField()
    editions = HeldEditionSerializer(many=True, help_text="Oldest first")


class LeaderboardRowSerializer(serializers.Serializer):
    """
    A person on the all-time leaderboard (a PlayerRecord, see olympic_warriors.profiles):
    places and average rank; the order comes from the places only. The small photo, and
    the showcase's badges without its `auto` flag (nobody edits from the leaderboard): the
    view computes them for every row at once and passes them as context["showcases"], by
    user id.
    Public: names only, never the username (the login name) nor the email, nor the stored
    pins or anything else only /me/ carries.
    """

    id = serializers.IntegerField(source="user_id", help_text="The user id, not a Player id")
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    played = serializers.IntegerField()
    counted = serializers.IntegerField()
    average_rank = serializers.FloatField(allow_null=True)
    places = PlaceSerializer(many=True, help_text="Counted editions, best rank first")
    position = serializers.IntegerField(allow_null=True)
    photo = serializers.SerializerMethodField()
    showcase = serializers.SerializerMethodField()

    @extend_schema_field(serializers.CharField(allow_null=True, help_text="128 px, or null"))
    def get_photo(self, obj):
        """The record's small URL, or None without a photo."""
        return obj.photo["small"] if obj.photo else None

    @extend_schema_field(ShowcaseBadgeSerializer(many=True, help_text=f"At most {SHOWCASE_SIZE}, in order"))
    def get_showcase(self, obj):
        """The showcase's badges from context["showcases"], [] for someone without one."""
        badges = self.context.get("showcases", {}).get(obj.user_id, [])
        return ShowcaseBadgeSerializer(badges, many=True).data


class ProfileBadgePartnerSerializer(serializers.Serializer):
    """The other person of a comrades badge or progress entry: names and small photo only."""

    id = serializers.IntegerField(help_text="The user id")
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    photo = serializers.CharField(allow_null=True, help_text="128 px, or null")


class ProfileBadgeSerializer(serializers.Serializer):
    """One badge on a profile: the rows of one (code, discipline, partner), see
    badges.profile_badges."""

    code = serializers.CharField()
    tier = serializers.IntegerField(help_text="0 untiered, 1 to 3 (bronze, silver, gold)")
    years = serializers.ListField(child=serializers.IntegerField(), help_text="Oldest first")
    discipline = serializers.CharField(allow_null=True)
    partner = ProfileBadgePartnerSerializer(allow_null=True)


class ProfileProgressSerializer(serializers.Serializer):
    """How far a person is toward a badge whose rule is a count, as the last badge refresh
    stored it (see badges.progress_entries). The target is not sent: it follows from the
    code and the count."""

    code = serializers.CharField()
    value = serializers.IntegerField(
        allow_null=True, help_text="The count, or null once out of reach"
    )
    best = serializers.IntegerField(allow_null=True, help_text="A streak's best run, else null")
    reachable = serializers.BooleanField(help_text="False once the badge can no longer be earned")
    discipline = serializers.CharField(
        allow_null=True, help_text="specialist: the database Discipline.name counted, else null"
    )
    partner = ProfileBadgePartnerSerializer(
        allow_null=True, help_text="comrades: the partner counted, else null"
    )
    year = serializers.IntegerField(
        allow_null=True, help_text="clean-sweep: the year of the edition counted, else null"
    )


class BadgeStatsSerializer(serializers.Serializer):
    """badges.badge_stats: how many of the leaderboard's people hold each badge code
    (holders), and for the five tiered codes, how many hold at least each tier (tiers,
    [tier-1, tier-2, tier-3] counts). See the "Rarity" design spec."""

    players = serializers.IntegerField(help_text="Size of the leaderboard the stats are computed over")
    holders = serializers.DictField(
        child=serializers.IntegerField(), help_text="Badge code -> holder count, codes with a holder only"
    )
    tiers = serializers.DictField(
        child=serializers.ListField(child=serializers.IntegerField(), min_length=3, max_length=3),
        help_text="Tiered badge code -> [at-least-tier-1, -2, -3] holder counts, tiered codes with a holder only",
    )


class ProfileSerializer(serializers.Serializer):
    """A person's profile: position, counted editions and average rank, every edition
    newest first, the person's places per discipline, ordered like a medal table, the
    badges and the badge progress in catalogue order, badge rarity stats, the photo in both
    sizes and the showcase (never the stored pins as such: /me/ alone carries those)."""

    id = serializers.IntegerField(source="user_id", help_text="The user id, not a Player id")
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    position = serializers.IntegerField(allow_null=True)
    counted = serializers.IntegerField()
    average_rank = serializers.FloatField(allow_null=True)
    disciplines = DisciplinePlacesSerializer(many=True)
    editions = ProfileEditionSerializer(source="participations", many=True)
    # The view passes them as context["badges"] (from badges.profile_badges).
    badges = serializers.SerializerMethodField()
    # The view passes it as context["progress"] (from badges.progress_entries).
    progress = serializers.SerializerMethodField()
    # The view passes them as context["badge_stats"] (from badges.badge_stats): how many
    # people on /players hold each badge code, and for the tiered codes, at least each tier.
    badge_stats = serializers.SerializerMethodField()
    photo = PhotoSerializer(allow_null=True)
    # The view passes it as context["showcase"] (from badges.showcase, with the person's
    # pins and the rarity counts of badge_stats).
    showcase = serializers.SerializerMethodField()

    @extend_schema_field(ProfileBadgeSerializer(many=True))
    def get_badges(self, obj):  # pylint: disable=unused-argument
        return ProfileBadgeSerializer(self.context.get("badges", []), many=True).data

    @extend_schema_field(ProfileProgressSerializer(many=True))
    def get_progress(self, obj):  # pylint: disable=unused-argument
        return ProfileProgressSerializer(self.context.get("progress", []), many=True).data

    @extend_schema_field(BadgeStatsSerializer())
    def get_badge_stats(self, obj):  # pylint: disable=unused-argument
        return self.context.get("badge_stats")

    @extend_schema_field(ShowcaseSerializer())
    def get_showcase(self, obj):  # pylint: disable=unused-argument
        """context["showcase"], or an empty automatic one when none is given."""
        shown = self.context.get("showcase", {"auto": True, "badges": []})
        return ShowcaseSerializer(shown).data


class MeShowcaseSerializer(serializers.Serializer):
    """The caller's stored pins, as they left them (the showcase shown filters them)."""

    auto = serializers.BooleanField(help_text="No pin stored: the automatic showcase")
    codes = serializers.ListField(child=serializers.CharField(), help_text="In the pin order")


class MeSerializer(serializers.Serializer):
    """
    The caller's own account (GET /me/): any logged-in user, a person or not. The only
    payload carrying the username (the login name) and photo_locked, and only to their
    owner. A user without a UserProfile row reads as no photo, unlocked, no pins.
    """

    id = serializers.IntegerField(help_text="The user id, as on /profile/<id>/")
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    username = serializers.CharField(help_text="The login name")
    email = serializers.EmailField(allow_blank=True, help_text="The address, blank when none")
    is_staff = serializers.BooleanField(help_text="An organiser")
    is_person = serializers.BooleanField(
        help_text="An active player of an active edition: has a profile, a photo and a showcase"
    )
    can_register = serializers.BooleanField(
        help_text="A person, or invited by an organiser: may register for the open edition"
    )
    photo = PhotoSerializer(allow_null=True)
    photo_locked = serializers.BooleanField(help_text="Uploads refused by an organiser")
    showcase = MeShowcaseSerializer()
