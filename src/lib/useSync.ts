"use client";

import { useEffect, useRef } from "react";
import { useAppStore } from "./store";

const WS_URL = "ws://localhost:3099";
const DEBOUNCE_MS = 100;

/**
 * Hook that connects to the sync server and broadcasts/receives Zustand state.
 * Place this once in your root layout or a high-level provider.
 */
export function useStateSync() {
  const wsRef = useRef<WebSocket | null>(null);
  const isReceivingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let ws: WebSocket;

    function connect() {
      ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("[Sync] Connected to sync server");
      };

      ws.onmessage = (event) => {
        try {
          const remoteState = JSON.parse(event.data);
          isReceivingRef.current = true;
          // Merge incoming state (overwrite synced slices only)
          useAppStore.setState({
            requests: remoteState.requests,
            assets: remoteState.assets,
            quotations: remoteState.quotations,
            logs: remoteState.logs,
            users: remoteState.users,
          });
          // Small delay to avoid echo
          setTimeout(() => {
            isReceivingRef.current = false;
          }, 50);
        } catch (e) {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        console.log("[Sync] Disconnected. Reconnecting in 2s...");
        setTimeout(connect, 2000);
      };

      ws.onerror = () => {
        ws.close();
      };
    }

    connect();

    // Subscribe to store changes and broadcast
    const unsub = useAppStore.subscribe((state) => {
      if (isReceivingRef.current) return;
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

      // Debounce rapid changes
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const payload = JSON.stringify({
          requests: state.requests,
          assets: state.assets,
          quotations: state.quotations,
          logs: state.logs,
          users: state.users,
        });
        wsRef.current?.send(payload);
      }, DEBOUNCE_MS);
    });

    return () => {
      unsub();
      if (wsRef.current) wsRef.current.close();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);
}
