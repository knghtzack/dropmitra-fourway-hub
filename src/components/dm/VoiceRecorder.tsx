import { useRef, useState } from "react";
import { Mic, Square, Trash2 } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export function VoiceRecorder({
  value,
  onChange,
}: {
  value: string | undefined;
  onChange: (v?: string) => void;
}) {
  const { t: tr } = useLang();
  const [rec, setRec] = useState(false);
  const [left, setLeft] = useState(15);
  const mr = useRef<MediaRecorder | null>(null);
  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const m = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      m.ondataavailable = (e) => chunks.push(e.data);
      m.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const r = new FileReader();
        r.onload = () => onChange(String(r.result));
        r.readAsDataURL(new Blob(chunks, { type: m.mimeType }));
        setRec(false);
      };
      m.start();
      mr.current = m;
      setRec(true);
      setLeft(15);
      let t = 15;
      const iv = setInterval(() => {
        t -= 1;
        setLeft(t);
        if (t <= 0 || m.state !== "recording") {
          clearInterval(iv);
          if (m.state === "recording") m.stop();
        }
      }, 1000);
    } catch {
      alert(tr("माइक की अनुमति नहीं मिली", "Microphone permission was denied"));
    }
  };
  if (value)
    return (
      <div className="flex items-center gap-2">
        <audio src={value} controls className="h-9 w-full" />
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={() => onChange(undefined)}
          aria-label={tr("आवाज़ संदेश हटाएँ", "Remove voice note")}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    );
  return rec ? (
    <Button
      type="button"
      variant="destructive"
      onClick={() => mr.current?.stop()}
      className="w-full"
    >
      <Square className="size-4" /> {tr("रोकें", "Stop")} ({left}s)
    </Button>
  ) : (
    <Button type="button" variant="outline" onClick={start} className="w-full">
      <Mic className="size-4" />{" "}
      {tr("15 सेकंड में घर का रास्ता बोलिए", "Describe the way to your home in 15 seconds")}
    </Button>
  );
}
