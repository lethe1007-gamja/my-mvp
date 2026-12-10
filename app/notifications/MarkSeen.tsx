"use client";
// 알림 목록을 열면 모두 읽음 (B7). 화면이 실제로 열린 뒤에 처리해서, 미리 불러오기만으로는 읽음이 되지 않게
import { useEffect } from "react";
import { createClient } from "@/utils/supabase/client";

export default function MarkSeen() {
  useEffect(() => {
    createClient().rpc("mark_notifs_seen").then(() => {});
  }, []);
  return null;
}
