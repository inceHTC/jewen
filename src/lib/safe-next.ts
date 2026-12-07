/** Yalnızca site içi yollara yönlendirmeye izin verir (açık yönlendirmeyi engeller). */
export function safeNext(value: string | null, fallback = "/hesabim") {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}
