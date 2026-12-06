from typing import Literal

from pydantic import BaseModel, Field

GameMode = Literal["regular", "voll-fies"]


class PlayerPayload(BaseModel):
    id: str
    name: str


class RoundEntryPayload(BaseModel):
    playerId: str
    busted: bool = False
    numberCards: list[int] = Field(default_factory=list)
    bonuses: list[int] = Field(default_factory=list)
    hasDouble: bool = False
    maluses: list[int] = Field(default_factory=list)
    hasDivide: bool = False
    score: int = 0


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
