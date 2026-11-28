import httpx
from typing import Any, Optional
from functools import lru_cache
from .core.config import get_settings
from .core.logging import logger


class SupabaseQueryResult:
    def __init__(self, status_code: int, data: Any = None, raw_text: str = ""):
        self.status_code = status_code
        self.data = data if data is not None else []
        self.raw_text = raw_text

    @property
    def is_success(self) -> bool:
        return 200 <= self.status_code < 300


class SupabaseTableQuery:
    def __init__(self, base_url: str, headers: dict[str, str], table_name: str):
        self.url = f"{base_url.rstrip('/')}/rest/v1/{table_name}"
        self.headers = headers
        self.params: dict[str, str] = {}
        self._action: str = "select"
        self._data: Any = None
        self._on_conflict: str = ""
        self._result: Optional[SupabaseQueryResult] = None

    def select(self, columns: str = "*") -> "SupabaseTableQuery":
        self._action = "select"
        self.params["select"] = columns
        return self

    def eq(self, column: str, value: Any) -> "SupabaseTableQuery":
        if isinstance(value, bool):
            val_str = "true" if value else "false"
        else:
            val_str = str(value)
        self.params[column] = f"eq.{val_str}"
        return self

    def order(self, column: str, desc: bool = False) -> "SupabaseTableQuery":
        self.params["order"] = f"{column}.desc" if desc else f"{column}.asc"
        return self

    def limit(self, count: int) -> "SupabaseTableQuery":
        self.params["limit"] = str(count)
        return self

    def single(self) -> "SupabaseTableQuery":
        self.headers = {**self.headers, "Accept": "application/vnd.pgrst.object+json"}
        return self

    def insert(self, data: dict[str, Any] | list[dict[str, Any]]) -> "SupabaseTableQuery":
        self._action = "insert"
        self._data = data
        return self

    def update(self, data: dict[str, Any]) -> "SupabaseTableQuery":
        self._action = "update"
        self._data = data
        return self

    def upsert(self, data: dict[str, Any] | list[dict[str, Any]], on_conflict: str = "") -> "SupabaseTableQuery":
        self._action = "upsert"
        self._data = data
        self._on_conflict = on_conflict
        return self

    def delete(self) -> "SupabaseTableQuery":
        self._action = "delete"
        return self

    @property
    def is_success(self) -> bool:
        return self.execute().is_success

    @property
    def data(self) -> Any:
        return self.execute().data

    @property
    def status_code(self) -> int:
        return self.execute().status_code

    @property
    def raw_text(self) -> str:
        return self.execute().raw_text

    def execute(self) -> SupabaseQueryResult:
        if self._result is not None:
            return self._result

        try:
            with httpx.Client(timeout=10.0) as client:
                if self._action == "upsert":
                    headers = {
                        **self.headers,
                        "Prefer": "resolution=merge-duplicates,return=representation",
                    }
                    params = self.params.copy()
                    if self._on_conflict:
                        params["on_conflict"] = self._on_conflict
                    res = client.post(self.url, headers=headers, params=params, json=self._data)
                elif self._action == "update":
                    headers = {**self.headers, "Prefer": "return=representation"}
                    res = client.patch(self.url, headers=headers, params=self.params, json=self._data)
                elif self._action == "insert":
                    headers = {**self.headers, "Prefer": "return=representation"}
                    res = client.post(self.url, headers=headers, json=self._data)
                elif self._action == "delete":
                    headers = {**self.headers, "Prefer": "return=representation"}
                    res = client.delete(self.url, headers=headers, params=self.params)
                else:  # "select"
                    res = client.get(self.url, headers=self.headers, params=self.params)

                if res.is_success:
                    self._result = SupabaseQueryResult(res.status_code, res.json())
                else:
                    logger.warning(f"Supabase {self._action.upper()} {self.url} returned {res.status_code}: {res.text}")
                    self._result = SupabaseQueryResult(res.status_code, None, res.text)
                return self._result
        except Exception as e:
            logger.error(f"Supabase {self._action.upper()} connection error: {e}")
            self._result = SupabaseQueryResult(500, None, str(e))
            return self._result


class SupabaseClient:
    def __init__(self, url: str, key: str):
        self.url = url
        self.key = key
        self.headers = {
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
        }

    def table(self, table_name: str) -> SupabaseTableQuery:
        return SupabaseTableQuery(self.url, self.headers.copy(), table_name)


@lru_cache()
def get_supabase_client() -> SupabaseClient:
    """Get a Supabase client using the service role key (server-side only)."""
    settings = get_settings()
    key = settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY
    return SupabaseClient(settings.SUPABASE_URL, key)


@lru_cache()
def get_supabase_anon_client() -> SupabaseClient:
    """Get a Supabase client using the anon/publishable key."""
    settings = get_settings()
    return SupabaseClient(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
