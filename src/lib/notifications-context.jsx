"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { toast } from "sonner";

const INITIAL_DEMO_NOTIFICATIONS = [
  {
    id: "demo-notif-1",
    type: "system",
    title: "Apex Fabric Semantic Model osvježen",
    body: "Inkrementalni refresh (APEX-FABRIC-DEMO) završen za 14.2s — 512M+ redova spremno.",
    read: false,
    status: "unread",
    createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-notif-2",
    type: "alert",
    title: "Detektovana Cost-to-Serve anomalija",
    body: "3 udaljene poslovnice u regiji DC Krajina prelaze prag troška dostave od 0.65%.",
    read: false,
    status: "unread",
    createdAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
  },
];

const NotificationsContext = createContext({
  notifications: INITIAL_DEMO_NOTIFICATIONS,
  pendingRegistrations: [],
  pendingCount: 0,
  unreadCount: 2,
  isLoading: false,
  pushPermission: "default",
  requestPushPermission: async () => {},
  approveUserRegistration: async () => {},
  rejectUserRegistration: async () => {},
  markAllAsRead: async () => {},
  refreshNotifications: async () => {},
});

export function NotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState(INITIAL_DEMO_NOTIFICATIONS);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read && n.status !== "read").length,
    [notifications]
  );

  const requestPushPermission = useCallback(async () => {
    toast.info("Demo režim: sistemske obavijesti su simulirane lokalno.");
  }, []);

  const approveUserRegistration = useCallback(async () => {
    toast.success("Demo režim: zahtjev za pristup odobren.");
  }, []);

  const rejectUserRegistration = useCallback(async () => {
    toast.info("Demo režim: zahtjev za pristup odbijen.");
  }, []);

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true, status: "read" })));
  }, []);

  const refreshNotifications = useCallback(async () => {}, []);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        pendingRegistrations: [],
        pendingCount: 0,
        unreadCount,
        isLoading: false,
        pushPermission: "default",
        requestPushPermission,
        approveUserRegistration,
        rejectUserRegistration,
        markAllAsRead,
        refreshNotifications,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}
