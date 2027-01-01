import type { IUser } from "@/@types/userType";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { io, Socket } from "socket.io-client";
import type { DefaultEventsMap } from "@socket.io/component-emitter";
import useRequest from "@/hooks/useRequest";
import toast from "react-hot-toast";
import userRoutes from "@/service/endPoints/userEndPoints";
import type { IChat } from "@/@types/chatType";
import { useSearchParams } from "react-router-dom";
import InputEmoji from "react-input-emoji";
import type { IMessage } from "@/@types/messageType";
import Header from "../../components/user/Header";
import ProfileNavbar from "../../components/user/ProfileNavbar";
import Footer from "../../components/user/Footer";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { ScrollArea } from "../../components/ui/scroll-area";
import moment from "moment";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/ui/popover";
import type { INotification } from "@/@types/notificationType";
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCheck,
  Loader2,
  MessagesSquare,
  Search,
  Send,
} from "lucide-react";
import { motion } from "motion/react";

const Message = () => {
  const [chats, setChats] = useState<IChat[]>([]);
  const [text, setText] = useState("");
  const [currentChat, setCurrentChat] = useState<IChat>();
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const userId = useSelector((state: IUser) => state._id);
  const [searchParams, setSearchParams] = useSearchParams();
  const chatId = searchParams.get("chatId");
  const { doRequest, err } = useRequest();
  const [socket, setSocket] = useState<
    Socket<DefaultEventsMap, DefaultEventsMap> | undefined
  >();
  const [onlineUsers, setOnlineUsers] = useState<
    { userId: string; socketId: string }[]
  >([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  const [notifications, setNotifications] = useState<INotification[]>([]);
  const [query, setQuery] = useState("");
  const [sending, setSending] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  //* initial socket setup
  useEffect(() => {
    const newSocket = io(import.meta.env.VITE_APIGATEWAY, {
      path: "/message/socket.io",
    });
    setSocket(newSocket!);
    return () => {
      newSocket.disconnect();
    };
  }, [userId]);

  //* add user
  useEffect(() => {
    if (!socket) return;
    socket.emit("addNewUser", userId);
    socket.on("getOnlineUsers", (res) => {
      const filter = res.filter(
        (value: { userId: string }) => value.userId !== userId
      );
      setOnlineUsers(filter);
    });
  }, [socket]);

  //*get messages
  useEffect(() => {
    if (!socket) return;

    socket.on("getMessage", (message) => {
      const chatUser = currentChat?.members.find(
        (value) => value._id !== userId
      );
      if (chatUser?._id !== message.senderId) return;
      socket.emit(`seenMessage${message.senderId}`);
      setMessages((prev) => [...prev, { ...message }]);
    });

    socket.on("getMessageNotification", (res) => {
      toast.success(`You got a new message!`);
      const chatPartnerId = currentChat?.members.find(
        (usr) => usr._id !== userId
      )?._id;
      if (chatPartnerId !== res.senderId) {
        setNotifications((prev) => [res, ...prev]);
      }
    });

    socket.on("markSeenMessage", () => {
      setMessages((prev) =>
        prev.map((msg) => ({
          ...msg,
          isRead: true,
        }))
      );
    });
    socket.on(`seenMessage${userId}`, () => {
      console.log("success");
    });

    return () => {
      socket.off("getMessage");
      socket.off("getMessageNotification");
      socket.off("markSeenMessage");
      socket.off(`seenMessage${userId}`);
    };
  }, [socket, currentChat]);

  //* send message

  useEffect(() => {
    if (!socket) return;
    const recipientId = currentChat?.members.find(
      (value) => value._id !== userId
    );
    if (newMessage.length == 0) return;
    socket.emit("sendMessage", {
      text: newMessage,
      recipientId: recipientId?._id,
      senderId: userId,
      isRead: false,
    });
    setNewMessage("");
  }, [newMessage]);

  useEffect(() => {
    doRequest({
      url: `${userRoutes.chat}?userId=${userId}`,
      method: "get",
      body: {},
      onSuccess: (res) => {
        setChats(res.chats);
      },
    });
  }, [userId]);

  //* get current privet chat
  useEffect(() => {
    if (chatId) {
      doRequest({
        url: `${userRoutes.privetChat}/${chatId}`,
        method: "get",
        body: {},
        onSuccess: (res) => {
          doRequest({
            url: `${userRoutes.message}/${chatId}`,
            method: "get",
            body: {},
            onSuccess: (response) => {
              setCurrentChat(res.chat);
              setMessages(response.messages);
            },
          });
        },
      });
    }
  }, [chatId]);

  //* seenMsg

  useEffect(() => {
    if (chatId && currentChat) {
      socket?.emit("seenMsg", {
        senter: currentChat.members.find((mem) => mem._id !== userId)?._id,
      });
    }
  }, [chatId, currentChat]);

  //* markAsRead

  const markAsRead = async (sentId: string) => {
    doRequest({
      url: `${userRoutes.notification}/${userId}/${sentId}`,
      method: "patch",
      body: {},
      onSuccess: () => {
        setNotifications((prev) =>
          prev.filter((not) => not.senderId !== sentId)
        );
      },
    });
  };

  //* sent text

  const handletext = async (message?: string) => {
    const msgText = (message ?? text).trim();
    if (!msgText || !currentChat || sending) return;
    setSending(true);
    await doRequest({
      url: userRoutes.message,
      method: "post",
      body: { chatId: currentChat._id, senderId: userId, text: msgText },
      onSuccess: (response) => {
        setNewMessage(response.message.text);
        setText("");
        setMessages((prev) => [...prev, response.message]);
      },
    });
    setSending(false);
  };

  useEffect(() => {
    err?.map((err) => toast.error(err.message));
  }, [err]);

  //* derived helpers

  const getOtherMember = (chat: IChat) =>
    chat.members.find((member) => member._id !== userId);

  const findMember = (memberId: string) => {
    for (const chat of chats) {
      const member = chat.members.find((value) => value._id === memberId);
      if (member) return member;
    }
    return undefined;
  };

  const findChatByMember = (memberId: string) =>
    chats.find((chat) =>
      chat.members.some((value) => value._id === memberId)
    );

  const filteredChats = chats.filter((chat) =>
    (getOtherMember(chat)?.name ?? "")
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  const otherUser = currentChat ? getOtherMember(currentChat) : undefined;
  const isOtherOnline = otherUser
    ? onlineUsers.some((online) => online.userId === otherUser._id)
    : false;

  const handleBack = () => {
    searchParams.delete("chatId");
    setSearchParams(searchParams);
  };

  const openChatFromNotification = (notification: INotification) => {
    const chat = findChatByMember(notification.senderId);
    if (!chat) return;
    markAsRead(notification.senderId);
    searchParams.set("chatId", chat._id);
    setSearchParams(searchParams);
    setNotificationsOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <div className="flex flex-1 flex-col">
        <ProfileNavbar value="Messages" />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-600">
              Community
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
              Messages
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Reach out to instructors and fellow learners — every conversation
              lives here.
            </p>
          </div>

          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex h-[72vh] min-h-[540px] overflow-hidden rounded-2xl border bg-card shadow-sm"
          >
            {/* ── Chat list sidebar ─────────────────────────────── */}
            <aside
              className={`w-full shrink-0 flex-col border-r border-border bg-card sm:w-[320px] ${
                chatId ? "hidden sm:flex" : "flex"
              }`}
            >
              <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3.5">
                <div>
                  <h2 className="text-sm font-bold leading-tight">Chats</h2>
                  <p className="text-xs text-muted-foreground">
                    {chats.length}{" "}
                    {chats.length === 1 ? "conversation" : "conversations"}
                  </p>
                </div>

                <Popover open={notificationsOpen} onOpenChange={setNotificationsOpen}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      aria-label="Notifications"
                      className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted"
                    >
                      <Bell className="h-4 w-4" />
                      {notifications.length > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-card bg-teal-600 px-1 text-[9px] font-bold text-white">
                          {notifications.length > 9
                            ? "9+"
                            : notifications.length}
                        </span>
                      )}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-80 p-0">
                    <div className="flex items-center justify-between border-b border-border px-4 py-3">
                      <p className="text-sm font-semibold">Notifications</p>
                      {notifications.length > 0 && (
                        <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                          {notifications.length} new
                        </span>
                      )}
                    </div>
                    {notifications.length > 0 ? (
                      <div className="max-h-[340px] overflow-y-auto p-1">
                        {notifications.map((value: INotification, index) => {
                          const sender = findMember(value.senderId);
                          return (
                            <button
                              key={`${value._id}+${index}`}
                              type="button"
                              onClick={() => openChatFromNotification(value)}
                              className="flex w-full items-start gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-teal-50"
                            >
                              <Avatar className="h-8 w-8 shrink-0 border border-border">
                                <AvatarImage
                                  src={sender?.avatar.avatar_url}
                                />
                                <AvatarFallback>
                                  <i className="bi bi-person-circle text-xl"></i>
                                </AvatarFallback>
                              </Avatar>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm leading-snug">
                                  <span className="font-semibold">
                                    {sender?.name ?? "Someone"}
                                  </span>{" "}
                                  <span className="text-muted-foreground">
                                    sent you a new message
                                  </span>
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {moment(value.date).calendar()}
                                </p>
                              </div>
                              {!value.isRead && (
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal-600"></span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
                        <Bell className="h-5 w-5 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                          You're all caught up
                        </p>
                        <p className="text-xs text-muted-foreground">
                          New message alerts will appear here.
                        </p>
                      </div>
                    )}
                  </PopoverContent>
                </Popover>
              </div>

              <div className="border-b border-border px-3 py-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by name"
                    className="h-9 w-full rounded-lg border border-input bg-muted/40 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  />
                </div>
              </div>

              <ScrollArea className="min-h-0 flex-1">
                <div className="flex flex-col gap-1.5 p-2">
                  {filteredChats.length > 0 ? (
                    filteredChats.map((chat) => {
                      const member = getOtherMember(chat);
                      const isOnline = onlineUsers.some(
                        (value) => value.userId === member?._id
                      );
                      const unread = notifications.filter(
                        (not) => not.senderId === member?._id
                      ).length;
                      const isActive = chatId === chat._id;

                      return (
                        <button
                          key={chat._id}
                          type="button"
                          onClick={() => {
                            searchParams.set("chatId", chat._id);
                            setSearchParams(searchParams);
                            if (member) markAsRead(member._id);
                          }}
                          className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                            isActive
                              ? "border-teal-200 bg-teal-50"
                              : "border-transparent hover:bg-muted"
                          }`}
                        >
                          <div className="relative shrink-0">
                            <Avatar className="h-10 w-10 border border-border">
                              <AvatarImage
                                src={member?.avatar.avatar_url}
                              />
                              <AvatarFallback>
                                <i className="bi bi-person-circle text-2xl"></i>
                              </AvatarFallback>
                            </Avatar>
                            {isOnline && (
                              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-500"></span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-sm font-semibold">
                                {member?.name ?? "Unknown user"}
                              </p>
                              {unread > 0 && (
                                <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-teal-600 px-1.5 text-[10px] font-bold text-white">
                                  {unread > 9 ? "9+" : unread}
                                </span>
                              )}
                            </div>
                            <p
                              className={`truncate text-xs ${
                                isOnline
                                  ? "text-emerald-600"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {isOnline ? "Online" : "Offline"}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                      <MessagesSquare className="h-8 w-8 text-muted-foreground/60" />
                      <p className="text-sm font-medium">
                        {chats.length === 0
                          ? "No conversations yet"
                          : "No matches found"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {chats.length === 0
                          ? "When someone messages you, it will show up here."
                          : "Try a different name to search for."}
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </aside>

            {/* ── Conversation panel ────────────────────────────── */}
            <section
              className={`min-w-0 flex-1 flex-col ${
                chatId ? "flex" : "hidden sm:flex"
              }`}
            >
              {!chatId ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-500/25">
                    <MessagesSquare className="h-8 w-8" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Pick a conversation</h3>
                    <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                      Select a chat from the list to view the conversation and
                      reply in real time.
                    </p>
                  </div>
                </div>
              ) : !currentChat ? (
                <div className="flex flex-1 items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
                </div>
              ) : (
                <>
                  {/* chat header */}
                  <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                    <button
                      type="button"
                      onClick={handleBack}
                      aria-label="Back to chats"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted sm:hidden"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <div className="relative shrink-0">
                      <Avatar className="h-9 w-9 border border-border">
                        <AvatarImage src={otherUser?.avatar.avatar_url} />
                        <AvatarFallback>
                          <i className="bi bi-person-circle text-xl"></i>
                        </AvatarFallback>
                      </Avatar>
                      {isOtherOnline && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-500"></span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {otherUser?.name ?? "Conversation"}
                      </p>
                      <p
                        className={`text-xs ${
                          isOtherOnline
                            ? "text-emerald-600"
                            : "text-muted-foreground"
                        }`}
                      >
                        {isOtherOnline ? "Online now" : "Offline"}
                      </p>
                    </div>
                    <span className="ml-auto hidden rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[10px] font-bold tracking-wider text-teal-700 uppercase sm:inline">
                      Direct message
                    </span>
                  </div>

                  {/* messages */}
                  <ScrollArea className="min-h-0 flex-1 bg-muted/30">
                    <div className="flex flex-col gap-3 p-4">
                      {messages.map((msg, index) => {
                        const isMine = msg.senderId === userId;
                        return (
                          <motion.div
                            key={`${msg._id}+${index}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                            className={`flex ${
                              isMine ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 shadow-sm sm:max-w-[60%] ${
                                isMine
                                  ? "rounded-br-md bg-teal-600 text-white"
                                  : "rounded-bl-md border border-border bg-card"
                              }`}
                            >
                              <p className="text-sm break-words whitespace-pre-wrap leading-relaxed">
                                {msg.text}
                              </p>
                              <div
                                className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                  isMine
                                    ? "text-teal-100"
                                    : "text-muted-foreground"
                                }`}
                              >
                                <span>{moment(msg.createdAt).calendar()}</span>
                                {isMine &&
                                  (msg.isRead ? (
                                    <CheckCheck className="h-3.5 w-3.5" />
                                  ) : (
                                    <Check className="h-3.5 w-3.5" />
                                  ))}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>

                  {/* composer */}
                  <div className="border-t border-border bg-card px-3 py-3 sm:px-4">
                    <div className="flex items-end gap-2">
                      <div className="min-w-0 flex-1 rounded-2xl focus-within:ring-2 focus-within:ring-teal-500/30 [&_.react-input-emoji--container]:m-0 [&_.react-input-emoji--container]:w-full [&_.react-input-emoji--container]:text-foreground">
                        <InputEmoji
                          placeholder="Type a message"
                          placeholderColor="#94a3b8"
                          value={text}
                          onChange={(e) => {
                            const value = e == "</br>" ? "" : e;
                            setText(value);
                          }}
                          onEnter={(value) => {
                            if (value.trim()) void handletext(value);
                          }}
                          shouldReturn={true}
                          shouldConvertEmojiToImage={false}
                          borderRadius={16}
                          borderColor="var(--border)"
                          background="transparent"
                          height={46}
                          fontSize={15}
                          color="currentColor"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => void handletext()}
                        disabled={!text.trim() || sending}
                        aria-label="Send message"
                        className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-teal-600 text-white shadow-sm transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1.5 hidden text-[11px] text-muted-foreground sm:block">
                      Press{" "}
                      <span className="font-medium text-foreground">Enter</span>{" "}
                      to send ·{" "}
                      <span className="font-medium text-foreground">
                        Shift + Enter
                      </span>{" "}
                      for a new line
                    </p>
                  </div>
                </>
              )}
            </section>
          </motion.section>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default React.memo(Message);
