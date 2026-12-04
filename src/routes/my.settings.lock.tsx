import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { prefs, usePrefs } from "@/lib/prefs";
import { PinPad } from "@/components/my/PinPad";
import { SubHeader } from "@/components/my/ui";
import { DEMO_BLOCKED, isDemo } from "@/lib/demo";

export const Route = createFileRoute("/my/settings/lock")({
  head: () => ({
    meta: [
      { title: "앱 잠금 — 마이스토리" },
      { name: "description", content: "숫자 4자리로 앱을 잠가요." },
      { property: "og:title", content: "앱 잠금 — 마이스토리" },
      { property: "og:description", content: "숫자 4자리로 앱을 잠가요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LockSettings,
});

function LockSettings() {
  const { pinHash } = usePrefs();
  const navigate = useNavigate();
  const router = useRouter();
  const goBack = useCallback(() => {
    if (router.history.canGoBack()) router.history.back();
    else navigate({ to: "/my" });
  }, [router, navigate]);
  const [first, setFirst] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const onDone = useCallback(
    async (p: string) => {
      if (isDemo()) return void toast(DEMO_BLOCKED);
      if (!first) {
        setFirst(p);
        setErr(null);
        return;
      }
      if (p !== first) {
        setFirst(null);
        setErr("두 번 누른 숫자가 달라요. 다시 정해 주세요.");
        return;
      }
      await prefs.setPin(p);
      try { sessionStorage.setItem("mystory.unlocked", "1"); } catch { /* noop */ }
      toast("앱 잠금을 켰어요");
      goBack();
    },
    [first, goBack],
  );
  return (
    <main className="pb-6">
      <SubHeader title="앱 잠금" onBack={goBack} />
      {isDemo() ? (
        <div className="space-y-4 px-6">
          <p className="text-body">체험용 기기에서는 앱 잠금을 켤 수 없어요. 다음 분도 바로 써 볼 수 있게 잠그지 않아요.</p>
          {pinHash && (
            <button
              type="button"
              className="flex h-14 w-full items-center justify-center rounded-full border border-ink text-body font-medium"
              onClick={async () => { await prefs.setPin(null); toast("앱 잠금을 껐어요"); }}
            >
              앱 잠금 끄기
            </button>
          )}
        </div>
      ) : pinHash ? (
        <div className="space-y-4 px-6">
          <p className="text-body">앱 잠금이 켜져 있어요. 앱을 열 때마다 숫자 4자리를 입력해야 해요.</p>
          <button
            type="button"
            className="flex h-14 w-full items-center justify-center rounded-full border border-ink text-body font-medium"
            onClick={async () => { await prefs.setPin(null); toast("앱 잠금을 껐어요"); }}
          >
            앱 잠금 끄기
          </button>
        </div>
      ) : (
        <PinPad title={first ? "한 번 더 눌러 주세요." : "숫자 4자리를 정해 주세요."} error={err} onDone={onDone} />
      )}
    </main>
  );
}
