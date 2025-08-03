"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "./ui/input";
import { Lock } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";

export const PasswordDialog = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    if (localStorage.getItem("token")) {
      setIsAuthenticated(true);
    }
  }, []);

  const handlePasswordSubmit = async () => {
    // Simple password check - in production, use proper authentication
    if (password === process.env.NEXT_PUBLIC_ACCESS_KEY) {
      setIsAuthenticated(true);
      localStorage.setItem("token", "ac" + Date.now().toString());
    } else {
      setPasswordError("Incorrect access key");
    }
  };

  const handlePasswordKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handlePasswordSubmit();
    }
  };

  return (
    <Dialog open={!isAuthenticated} onOpenChange={() => {}}>
      <DialogContent
        className={`sm:max-w-md [&>button]:hidden ${
          false ? "dark bg-gray-900" : "bg-gray-50"
        }`}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Enter Passcode
          </DialogTitle>
          <DialogDescription>
            Please enter the passcode to access the chat interface.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Passcode</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyUp={handlePasswordKeyPress}
              placeholder="Enter here..."
              className={passwordError ? "border-red-500" : ""}
            />
            {passwordError && (
              <p className="text-sm text-red-500">{passwordError}</p>
            )}
          </div>
          <Button onClick={handlePasswordSubmit} className="w-full">
            Access Chat
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
