"use client";

import type React from "react";

import { useState, useRef, useEffect, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, MoreVertical, Moon, Sun } from "lucide-react";
import { PasswordDialog } from "@/components/password-dialog";
import Markdown from "react-markdown";
import { chartResultToJSON } from "@/utils/chart-result-to-json";
import { ChartBlock } from "@/components/chart-block";
import { getStringBetween } from "@/utils/getStringBetween";

interface Message {
  id: string;
  content: string | ReactNode;
  sender: "user" | "other";
  timestamp: Date;
  senderName: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "Hey! How are you doing today?",
      sender: "other",
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      senderName: "Alex",
    },
  ]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      content: newMessage.trim(),
      sender: "user",
      timestamp: new Date(),
      senderName: "You",
    };

    await setMessages((prev) => [...prev, message]);
    setNewMessage("");

    setIsLoading(true);
    try {
      const loadingMsg: Message = {
        id: `${messages.length + 1}`,
        content: "loading...",
        sender: "other",
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        senderName: "Alex",
      };
      await setMessages((prev) => [...prev, loadingMsg]);
      const response = await fetch("api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: message.content,
        }),
      });

      let aiMessage: Message;

      let chartResult: string | undefined = undefined;

      if (!response.ok) {
        aiMessage = {
          id: `${messages.length + 1}`,
          content: "Server error occurred",
          sender: "other",
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
          senderName: "Alex",
        };
      } else {
        const res = await response.json();

        if (!res?.result?.formattedResult && !res?.result?.chartResult) {
          aiMessage = {
            id: `${messages.length + 1}`,
            content: "Server error occurred",
            sender: "other",
            timestamp: new Date(Date.now() - 1000 * 60 * 30),
            senderName: "Alex",
          };
        } else {
          aiMessage = {
            id: `${messages.length + 1}`,
            content: <Markdown>{res?.result.formattedResult}</Markdown>,
            sender: "other",
            timestamp: new Date(Date.now() - 1000 * 60 * 30),
            senderName: "Alex",
          };
          chartResult = res?.result.chartResult;
        }
      }

      await setMessages((prev) => {
        const arr = [...prev];
        arr[arr.length - 1] = aiMessage;
        return arr;
      });

      //render chart
      const parsedResult = chartResultToJSON(chartResult);
      if (parsedResult) {
        // const xAxis = getStringBetween(chartResult, '"xAxis": "', '",');
        // const yAxis = getStringBetween(chartResult, '"yAxis": "', '"}');

        const aiChart: Message = {
          id: `${messages.length + 1}chart`,
          content: (
            <ChartBlock
              data={parsedResult.data}
              xAxis={parsedResult.xAxis}
              yAxis={parsedResult.yAxis}
            />
          ),
          sender: "other",
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
          senderName: "Alex",
        };

        setTimeout(() => {
          setMessages((prev) => {
            const arr = [...prev];
            arr.push(aiChart);
            return arr;
          });
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div
      className={`flex flex-col h-screen ${
        isDarkMode ? "dark bg-gray-900" : "bg-gray-50"
      }`}
    >
      {/* Header */}
      <div
        className={`${
          isDarkMode
            ? "bg-gray-800 border-gray-700"
            : "bg-white border-gray-200"
        } border-b p-4 flex items-center justify-between`}
      >
        <div className="flex items-center space-x-3">
          <Avatar>
            <AvatarFallback className="bg-blue-500 text-white">
              VI
            </AvatarFallback>
          </Avatar>
          <div>
            <h1
              className={`font-semibold ${
                isDarkMode ? "text-white" : "text-gray-900"
              }`}
            >
              EDA SQL POV GPT
            </h1>
            <p className="text-sm text-green-500">Online</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            className={`${
              isDarkMode
                ? "text-gray-300 hover:text-white hover:bg-gray-700"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {isDarkMode ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={`${
              isDarkMode
                ? "text-gray-300 hover:text-white hover:bg-gray-700"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <MoreVertical className="h-5 w-5" />
          </Button>
        </div>
      </div>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`flex items-end space-x-2 max-w-xs lg:max-w-md ${
                message.sender === "user"
                  ? "flex-row-reverse space-x-reverse"
                  : ""
              }`}
            >
              <Avatar className="w-8 h-8">
                <AvatarFallback
                  className={`text-xs ${
                    message.sender === "user"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-500 text-white"
                  }`}
                >
                  {message.sender === "user" ? "YU" : "AI"}
                </AvatarFallback>
              </Avatar>
              <div
                className={`rounded-lg px-3 py-2 ${
                  message.sender === "user"
                    ? "bg-blue-500 text-white"
                    : isDarkMode
                    ? "bg-gray-700 text-gray-100 border border-gray-600"
                    : "bg-white text-gray-900 border border-gray-200"
                }`}
              >
                <p className="text-sm">{message.content}</p>
                <p
                  className={`text-xs mt-1 ${
                    message.sender === "user"
                      ? "text-blue-100"
                      : isDarkMode
                      ? "text-gray-400"
                      : "text-gray-500"
                  }`}
                >
                  {formatTime(message.timestamp)}
                </p>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      {/* Message Input */}
      <div
        className={`${
          isDarkMode
            ? "bg-gray-800 border-gray-700"
            : "bg-white border-gray-200"
        } border-t p-4`}
      >
        <form onSubmit={handleSendMessage} className="flex space-x-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className={`flex-1 ${
              isDarkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                : "bg-white border-gray-300"
            }`}
            maxLength={500}
          />
          <Button type="submit" disabled={isLoading || !newMessage.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
        <p
          className={`text-xs mt-2 text-center ${
            isDarkMode ? "text-gray-400" : "text-gray-500"
          }`}
        >
          Press Enter to send • {newMessage.length}/500 characters
        </p>
      </div>
      <PasswordDialog />
    </div>
  );
}
