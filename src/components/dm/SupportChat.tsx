import { useEffect, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { useDM, type SupportThread } from "@/lib/store";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const topics = ["Order complaint", "Payment / refund", "Partner enquiry", "Rider enquiry", "Other"];
function useTopicLabel() {
  const { t } = useLang();
  return (topic: string) =>
    ({
      "Order complaint": t("ऑर्डर की शिकायत", "Order complaint"),
      "Payment / refund": t("भुगतान और धनवापसी", "Payment / refund"),
      "Partner enquiry": t("दुकानदार की पूछताछ", "Partner enquiry"),
      "Rider enquiry": t("सवार की पूछताछ", "Rider enquiry"),
      Other: t("अन्य", "Other"),
    })[topic] ?? topic;
}

function Conversation({ thread, admin = false }: { thread: SupportThread; admin?: boolean }) {
  const { update } = useDM();
  const { t } = useLang();
  const [text, setText] = useState("");
  const send = () => {
    const value = text.trim();
    if (!value) return;
    update((s) => ({
      ...s,
      supportThreads: s.supportThreads.map((item) =>
        item.id === thread.id
          ? {
              ...item,
              messages: [
                ...item.messages,
                {
                  id: crypto.randomUUID(),
                  sender: admin ? "admin" : "customer",
                  text: value,
                  at: Date.now(),
                },
              ],
            }
          : item,
      ),
    }));
    setText("");
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div
        aria-live="polite"
        className="max-h-96 min-h-40 space-y-3 overflow-y-auto rounded-lg border bg-muted p-3"
      >
        {thread.messages.map((m) => (
          <div
            key={m.id}
            className={
              m.sender === "admin"
                ? "mr-4 rounded-lg border bg-card p-3"
                : "ml-4 rounded-lg bg-secondary p-3"
            }
          >
            <p className="text-xs font-semibold text-muted-foreground">
              {m.sender === "admin" ? t("सहायता टीम", "Support team") : t("आप", "You")}
            </p>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm">{m.text}</p>
          </div>
        ))}
      </div>
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <Label htmlFor={`message-${thread.id}`}>
          {admin ? "Reply" : t("आपका संदेश", "Your message")}
        </Label>
        <Textarea
          id={`message-${thread.id}`}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button type="submit" disabled={!text.trim()}>
          <Send className="size-4" />
          {admin ? "Send reply" : t("भेजें", "Send")}
        </Button>
      </form>
    </div>
  );
}

export function CustomerSupportChat() {
  const { state, update, loaded } = useDM();
  const { t } = useLang();
  const label = useTopicLabel();
  const [threadId, setThreadId] = useState<string>();
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("Order complaint");
  const [message, setMessage] = useState("");
  useEffect(() => {
    setThreadId(localStorage.getItem("dm-support-thread") ?? undefined);
  }, []);
  const thread = state.supportThreads.find((item) => item.id === threadId);
  const start = () => {
    if (!name.trim() || !message.trim()) return;
    const id = crypto.randomUUID();
    update((s) => ({
      ...s,
      supportThreads: [
        ...s.supportThreads,
        {
          id,
          topic,
          name: name.trim(),
          messages: [
            { id: crypto.randomUUID(), sender: "customer", text: message.trim(), at: Date.now() },
          ],
        },
      ],
    }));
    localStorage.setItem("dm-support-thread", id);
    setThreadId(id);
    setMessage("");
  };
  return (
    <div className="mt-6 space-y-4">
      <p className="border-l-4 border-warning bg-warning-soft p-3 text-sm">
        {t(
          "नमूना बातचीत: संदेश केवल इस ब्राउज़र में सहेजे जाते हैं। अलग उपकरण पर सहायता टीम को नहीं पहुँचते। गोपनीय जानकारी न भेजें।",
          "Demo chat: messages stay in this browser and do not reach support on another device. Do not send sensitive information.",
        )}
      </p>
      {!loaded ? (
        <p>{t("खोल रहे हैं…", "Loading…")}</p>
      ) : thread ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">{label(thread.topic)}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                localStorage.removeItem("dm-support-thread");
                setThreadId(undefined);
              }}
            >
              {t("नई बातचीत", "New conversation")}
            </Button>
          </div>
          <Conversation thread={thread} />
        </>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            start();
          }}
        >
          <div className="space-y-1">
            <Label htmlFor="chat-name">{t("नाम", "Name")}</Label>
            <Input id="chat-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="chat-topic">{t("विषय", "Topic")}</Label>
            <select
              id="chat-topic"
              className="w-full rounded-md border bg-background p-2"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              {topics.map((item) => (
                <option key={item} value={item}>
                  {label(item)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="chat-first-message">{t("आपका संदेश", "Your message")}</Label>
            <Textarea
              id="chat-first-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={!name.trim() || !message.trim()}>
            <MessageCircle className="size-4" />
            {t("बातचीत शुरू करें", "Start chat")}
          </Button>
        </form>
      )}
    </div>
  );
}

export function AdminSupportInbox() {
  const { state } = useDM();
  const [selected, setSelected] = useState<string>();
  const thread =
    state.supportThreads.find((item) => item.id === selected) ?? state.supportThreads[0];
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Support chat inbox</h2>
      <p className="text-sm text-muted-foreground">Browser-local demo conversations only.</p>
      {state.supportThreads.length === 0 ? (
        <p>No conversations yet.</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-[240px_minmax(0,1fr)]">
          <nav className="flex flex-col gap-2">
            {state.supportThreads.map((item) => (
              <Button
                key={item.id}
                variant={item.id === thread?.id ? "secondary" : "outline"}
                className="h-auto justify-start whitespace-normal text-left"
                onClick={() => setSelected(item.id)}
              >
                {item.name} · {item.topic}
              </Button>
            ))}
          </nav>
          {thread && <Conversation key={thread.id} thread={thread} admin />}
        </div>
      )}
    </section>
  );
}
