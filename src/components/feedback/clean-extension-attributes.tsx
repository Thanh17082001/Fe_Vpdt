"use client";

import * as React from "react";

/**
 * CleanExtensionAttributes:
 * Tự động dọn sạch các thuộc tính do Browser Extension (như Bitdefender / Chrome Extension)
 * chèn vào DOM (bis_skin_checked, bis_register,...) trước và trong khi React hydrate.
 */
export function CleanExtensionAttributes() {
  React.useEffect(() => {
    // Dọn dẹp DOM attributes do extension tạo ra
    const clean = () => {
      const elements = document.querySelectorAll("[bis_skin_checked], [bis_register]");
      elements.forEach((el) => {
        el.removeAttribute("bis_skin_checked");
        el.removeAttribute("bis_register");
      });
    };

    clean();

    // Giám sát nếu extension cố tình chèn lại
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (
          mutation.type === "attributes" &&
          (mutation.attributeName === "bis_skin_checked" ||
            mutation.attributeName === "bis_register")
        ) {
          (mutation.target as Element).removeAttribute(mutation.attributeName);
        }
      }
    });

    observer.observe(document.body, {
      attributes: true,
      subtree: true,
      attributeFilter: ["bis_skin_checked", "bis_register"],
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
