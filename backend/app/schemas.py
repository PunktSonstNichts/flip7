from typing import Any, Literal

from pydantic import BaseModel, Field, model_validator

GameMode = Literal["regular", "voll-fies"]


class PlayerPayload(BaseModel):
    id: str
    name: str


class RoundEntryPayload(BaseModel):
    playerId: str
    busted: bool = False
    numberCards: list[int] = Field(default_factory=list)
    bonuses: list[int] = Field(default_factory=list)
    hasFactor: bool = False
    score: int = 0

    @model_validator(mode="before")
    @classmethod
    def migrate_legacy_fields(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        migrated = dict(data)
        bonuses = migrated.get("bonuses")
        maluses = migrated.pop("maluses", None)
        if not bonuses and maluses:
            migrated["bonuses"] = maluses
        has_double = migrated.pop("hasDouble", None)
        has_divide = migrated.pop("hasDivide", None)
        if "hasFactor" not in migrated:
            migrated["hasFactor"] = bool(has_double or has_divide)
        return migrated


class RoundPayload(BaseModel):
    id: str
    number: int
    entries: list[RoundEntryPayload] = Field(default_factory=list)


class GamePayload(BaseModel):
    id: str
    tableName: str | None = None
    targetScore: int = 200
    mode: GameMode = "regular"
    players: list[PlayerPayload]
    rounds: list[RoundPayload] = Field(default_factory=list)
    createdAt: str
    updatedAt: str


class GameSummary(BaseModel):
    id: str
    tableName: str | None
    targetScore: int
    mode: GameMode = "regular"
    players: list[str]
    roundCount: int
    updatedAt: str
    totals: dict[str, int]
