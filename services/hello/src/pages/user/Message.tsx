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
import { Badge } from "../../components/ui/badge";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCheck,
  MessageCircle,
  MessageSquare,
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
  const [notifications, setNotifications] = useState<INotification[]>([]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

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
      const isFromCurrentChat =
        currentChat?.members.find((usr) => usr._id !== userId)?._id ===
        res.senderId;
      if (!isFromCurrentChat) {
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

    return () => {
      socket.off("getMessage");
      socket.off("getMessageNotification");
      socket.off("markSeenMessage");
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
  const handletext = async (overrideText?: string) => {
    const textToSend = overrideText ?? text;
    if (!textToSend || textToSend === "</br>" || !textToSend.trim()) return;
    doRequest({
      url: userRoutes.message,
      method: "post",
      body: {
        chatId: currentChat?._id,
        senderId: userId,
        text: textToSend,
      },
      onSuccess: (response) => {
        setNewMessage(response.message.text);
        setText("");
        setMessages((prev) => [...prev, response.message]);
      },
    });
  };

  //* open a conversation from the list
  const openChat = (chat: IChat) => {
    searchParams.set("chatId", chat._id);
    setSearchParams(searchParams);
    const otherId = chat.members.find((member) => member._id !== userId)?._id;
    if (otherId) markAsRead(otherId);
  };

  //* open a conversation from a notification
  const openNotification = (value: INotification) => {
    markAsRead(value.senderId);
    const chat = chats.find((chat) =>
      chat.members.some((mem) => mem._id === value.senderId)
    );
    if (chat) {
      searchParams.set("chatId", chat._id);
      setSearchParams(searchParams);
    }
  };

  //* mobile: go back to the conversation list
  const backToList = () => {
    searchParams.delete("chatId");
    setSearchParams(searchParams);
    setCurrentChat(undefined);
    setMessages([]);
  };

  useEffect(() => {
    err?.map((err) => toast.error(err.message));
  }, [err]);

  //* derived values
  const chatOther = currentChat?.members.find((user) => user._id !== userId);
  const chatOnline =
    !!chatOther && onlineUsers.some((val) => val.userId === chatOther._id);
  const isOnline = (id?: string) =>
    !!id && onlineUsers.some((val) => val.userId === id);
  const findMember = (memberId: string) => {
    for (const chat of chats) {
      const member = chat.members.find((mem) => mem._id === memberId);
      if (member) return member;
    }
    return undefined;
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <div className="flex flex-1 flex-col">
        <ProfileNavbar value="Messages" />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-600">
              Messages
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Inbox</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Chat with instructors and students on EduHub in real time.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="overflow-hidden rounded-2xl border bg-card shadow-sm"
          >
            <div className="grid h-[70vh] min-h-[560px] grid-cols-1 lg:grid-cols-[320px_1fr]">
              {/* ── Conversation list ─────────────────────────── */}
              <aside
                className={cn(
                  "min-h-0 flex-col border-b lg:border-b-0 lg:border-r",
                  currentChat ? "hidden lg:flex" : "flex"
                )}
              >
                <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold">Conversations</h2>
                    <p className="text-xs text-muted-foreground">
                      {chats.length} {chats.length === 1 ? "chat" : "chats"}
                    </p>
                  </div>

                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        aria-label="Notifications"
                        className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      >
                        <Bell className="h-4 w-4" />
                        {notifications.length > 0 && (
                          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-teal-600 px-1 text-[10px] font-semibold tabular-nums text-white">
                            {notifications.length > 9
                              ? "9+"
                              : notifications.length}
                          </span>
                        )}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-80 p-0">
                      <div className="border-b px-4 py-3">
                        <h3 className="text-sm font-semibold">Notifications</h3>
                        <p className="text-xs text-muted-foreground">
                          New messages from your conversations
                        </p>
                      </div>
                      <ScrollArea
                        className={
                          notifications.length > 0 ? "max-h-[60vh]" : ""
                        }
                      >
                        {notifications.length > 0 ? (
                          <div className="divide-y">
                            {notifications.map((value, index) => {
                              const sender = findMember(value.senderId);
                              return (
                                <button
                                  key={`${value._id}+${index}`}
                                  type="button"
                                  onClick={() => openNotification(value)}
                                  className={cn(
                                    "flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-accent",
                                    value.isRead ? "" : "bg-teal-50"
                                  )}
                                >
                                  <div className="flex items-center gap-2.5">
                                    <Avatar className="h-7 w-7 shrink-0">
                                      <AvatarImage
                                        src={sender?.avatar.avatar_url}
                                      />
                                      <AvatarFallback>
                                        <i className="bi bi-person-circle text-base"></i>
                                      </AvatarFallback>
                                    </Avatar>
                                    <p className="min-w-0 flex-1 text-sm leading-snug">
                                      <span className="font-semibold">
                                        {sender?.name ||
                                          value.senderName ||
                                          "Someone"}
                                      </span>{" "}
                                      <span className="text-muted-foreground">
                                        sent you a new message
                                      </span>
                                    </p>
                                    {!value.isRead && (
                                      <span className="h-2 w-2 shrink-0 rounded-full bg-teal-600" />
                                    )}
                                  </div>
                                  <p className="pl-[2.375rem] text-xs text-muted-foreground">
                                    {moment(value.date).calendar()}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                            <Bell className="h-5 w-5 text-muted-foreground" />
                            <p className="text-sm font-medium">
                              You're all caught up
                            </p>
                            <p className="text-xs text-muted-foreground">
                              No new notifications right now.
                            </p>
                          </div>
                        )}
                      </ScrollArea>
                    </PopoverContent>
                  </Popover>
                </div>

                <ScrollArea className="min-h-0 flex-1">
                  {chats.length > 0 ? (
                    <div className="divide-y">
                      {chats.map((chat) => {
                        const otherUser = chat.members.find(
                          (usr) => usr._id !== userId
                        );
                        const unread = notifications.filter(
                          (not) => not.senderId === otherUser?._id
                        ).length;
                        const online = isOnline(otherUser?._id);
                        const active = currentChat?._id === chat._id;

                        return (
                          <button
                            key={chat._id}
                            type="button"
                            onClick={() => openChat(chat)}
                            className={cn(
                              "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
                              active
                                ? "bg-teal-50"
                                : "hover:bg-accent/60"
                            )}
                          >
                            <span className="relative shrink-0">
                              <Avatar className="h-10 w-10">
                                <AvatarImage
                                  src={otherUser?.avatar.avatar_url}
                                />
                                <AvatarFallback>
                                  <i className="bi bi-person-circle text-2xl"></i>
                                </AvatarFallback>
                              </Avatar>
                              {online && (
                                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-500" />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center justify-between gap-2">
                                <span className="truncate text-sm font-semibold">
                                  {otherUser?.name}
                                </span>
                                {unread > 0 && (
                                  <Badge
                                    variant="outline"
                                    className="h-5 min-w-5 shrink-0 rounded-full bg-teal-600 px-1.5 font-mono tabular-nums text-white"
                                  >
                                    {unread > 5 ? "5+" : unread}
                                  </Badge>
                                )}
                              </span>
                              <span
                                className={cn(
                                  "mt-0.5 block text-xs",
                                  online
                                    ? "text-emerald-600"
                                    : "text-muted-foreground"
                                )}
                              >
                                {online ? "Online" : "Offline"}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 px-6 py-12 text-center">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <MessageSquare className="h-5 w-5" />
                      </span>
                      <p className="text-sm font-semibold">
                        No conversations yet
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Chats with instructors and students will appear here.
                      </p>
                    </div>
                  )}
                </ScrollArea>
              </aside>

              {/* ── Active conversation ───────────────────────── */}
              <section
                className={cn(
                  "min-h-0 flex-col",
                  currentChat ? "flex" : "hidden lg:flex"
                )}
              >
                {currentChat ? (
                  <>
                    <div className="flex items-center gap-2 border-b px-3 py-2.5 sm:px-4">
                      <button
                        type="button"
                        onClick={backToList}
                        aria-label="Back to conversations"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:hidden"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <span className="relative shrink-0">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={chatOther?.avatar.avatar_url} />
                          <AvatarFallback>
                            <i className="bi bi-person-circle text-xl"></i>
                          </AvatarFallback>
                        </Avatar>
                        {chatOnline && (
                          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-500" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {chatOther?.name}
                        </p>
                        <p
                          className={cn(
                            "text-xs",
                            chatOnline
                              ? "text-emerald-600"
                              : "text-muted-foreground"
                          )}
                        >
                          {chatOnline ? "Online now" : "Offline"}
                        </p>
                      </div>
                    </div>

                    <ScrollArea className="min-h-0 flex-1 px-4 py-4">
                      {messages.length > 0 ? (
                        <div className="flex flex-col gap-2.5">
                          {messages.map((msg, index) => {
                            const isOwn = msg.senderId === userId;
                            return (
                              <div
                                key={`${msg._id}+${index}`}
                                className={cn(
                                  "flex",
                                  isOwn ? "justify-end" : "justify-start"
                                )}
                              >
                                <div
                                  className={cn(
                                    "max-w-[78%] rounded-2xl px-3.5 py-2.5 shadow-sm",
                                    isOwn
                                      ? "rounded-br-sm bg-teal-600 text-white"
                                      : "rounded-bl-sm border bg-card"
                                  )}
                                >
                                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                                    {msg.text}
                                  </p>
                                  <div
                                    className={cn(
                                      "mt-1 flex items-center justify-end gap-1.5 text-[11px]",
                                      isOwn
                                        ? "text-white/70"
                                        : "text-muted-foreground"
                                    )}
                                  >
                                    <span>
                                      {moment(msg.createdAt).calendar()}
                                    </span>
                                    {isOwn &&
                                      (msg.isRead ? (
                                        <CheckCheck className="h-3.5 w-3.5 text-sky-300" />
                                      ) : (
                                        <Check className="h-3.5 w-3.5 text-white/70" />
                                      ))}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                          <div ref={messagesEndRef} />
                        </div>
                      ) : (
                        <div className="flex h-full min-h-[240px] items-center justify-center px-4 text-center text-sm text-muted-foreground">
                          No messages yet — start the conversation.
                        </div>
                      )}
                    </ScrollArea>

                    <div className="border-t bg-background px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <InputEmoji
                          placeholder="Type a message"
                          placeholderColor="#71717a"
                          value={text}
                          onChange={(e) => {
                            const value = e == "</br>" ? "" : e;
                            setText(value);
                          }}
                          onEnter={(value) => {
                            if (value && value !== "</br>" && value.trim())
                              handletext(value);
                          }}
                          shouldReturn={true}
                          shouldConvertEmojiToImage={false}
                          borderRadius={12}
                          borderColor="transparent"
                          background="transparent"
                        />
                        <button
                          type="button"
                          onClick={() => handletext()}
                          disabled={!text.trim()}
                          aria-label="Send message"
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white transition-colors hover:bg-teal-700 disabled:pointer-events-none disabled:opacity-50"
                        >
                          <Send className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <MessageCircle className="h-7 w-7" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">
                        Select a conversation
                      </p>
                      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                        Choose a chat from the list to read messages and reply.
                      </p>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </motion.div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default React.memo(Message);
