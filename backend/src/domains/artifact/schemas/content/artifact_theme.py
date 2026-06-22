from pydantic import BaseModel

DEFAULT_LIGHT_BG = "#FFFFFF"
DEFAULT_LIGHT_TEXT = "#111827"
DEFAULT_DARK_BG = "#1F2937"
DEFAULT_DARK_TEXT = "#F9FAFB"


class ArtifactThemeItem(BaseModel):
    bg: str
    text: str


class ArtifactTheme(BaseModel):
    light: ArtifactThemeItem
    dark: ArtifactThemeItem


DEFAULT_ARTIFACT_THEME = ArtifactTheme(
    light=ArtifactThemeItem(bg=DEFAULT_LIGHT_BG, text=DEFAULT_LIGHT_TEXT),
    dark=ArtifactThemeItem(bg=DEFAULT_DARK_BG, text=DEFAULT_DARK_TEXT),
)
