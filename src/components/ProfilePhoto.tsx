import { API_BASE_URL } from "../lib/api";
import "./ProfilePhoto.css";
import { useEffect, useRef, useState } from "react";
import profileImage from "../assets/default-profile.jpg";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";

type ProfilePhotoProps = {
  userId?: number | string;
  size?: number;
};

export default function ProfilePhoto({ userId, size = 40 }: ProfilePhotoProps) {
  const [photoUrl, setPhotoUrl] = useState<string>(profileImage);
  const [menuOpen, setMenuOpen] = useState(false);
  const [popupPosition, setPopupPosition] = useState({ top: 0, right: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const profileId = userId ?? localStorage.getItem("userId");

  useEffect(() => {
    if (!profileId) return;
    let isActive = true;
    let photoWasUpdated = false;

    const setPhoto = (photo: string | null) => {
      setPhotoUrl(
        photo
          ? photo.startsWith("http")
            ? photo
            : `${API_BASE_URL}/storage/${photo}`
          : profileImage,
      );
    };

    const handlePhotoUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<string | null>;
      photoWasUpdated = true;
      setPhoto(customEvent.detail);
    };

    window.addEventListener("profile-photo-updated", handlePhotoUpdated);

    const token = localStorage.getItem("token");
    fetch(`${API_BASE_URL}/api/profile/${profileId}`, {
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) throw new Error("Profile request failed");
        return response.json();
      })
      .then((user) => {
        if (!isActive || photoWasUpdated) return;
        const photo = user.user?.profile_photo;
        setPhoto(photo ?? null);
      })
      .catch(() => {
        if (isActive && !photoWasUpdated) setPhoto(null);
      });

    return () => {
      isActive = false;
      window.removeEventListener("profile-photo-updated", handlePhotoUpdated);
    };
  }, [profileId]);

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !popupRef.current?.contains(target)) {
        setMenuOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <div className="profile-menu">
      <button
        ref={triggerRef}
        className="profile-trigger"
        type="button"
        aria-label="Open profile menu"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => {
          const nextOpen = !menuOpen;
          if (nextOpen && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            setPopupPosition({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
          }
          setMenuOpen(nextOpen);
        }}
      >
        <img
          src={photoUrl}
          alt="Profile Photo"
          width={size}
          height={size}
          className="profile-photo"
        />
      </button>
      {menuOpen && createPortal(
        <div className="profile-popup" role="menu" ref={popupRef} style={popupPosition}>
          <Link
            to="/profile"
            role="menuitem"
            onClick={() => setMenuOpen(false)}
          >
            View profile
          </Link>
        </div>,
        document.body,
      )}
    </div>
  );
}


