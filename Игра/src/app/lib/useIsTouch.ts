/** Определяет, играет ли пользователь с сенсорного устройства (телефон/планшет). */
import { useEffect, useState } from "react";

export function useIsTouch(): boolean {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const update = () => {
      // Сенсорным считаем устройство с грубым указателем ИЛИ реальными точками касания.
      setIsTouch(mq.matches || navigator.maxTouchPoints > 0);
    };
    update();
    // Если пользователь реально коснулся экрана — точно телефон/планшет.
    const onTouch = () => setIsTouch(true);
    window.addEventListener("touchstart", onTouch, { once: true, passive: true });
    mq.addEventListener?.("change", update);
    return () => {
      window.removeEventListener("touchstart", onTouch);
      mq.removeEventListener?.("change", update);
    };
  }, []);

  return isTouch;
}
