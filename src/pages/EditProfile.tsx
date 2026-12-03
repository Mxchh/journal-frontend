import { API_BASE_URL } from "../lib/api";
import "./EditProfile.css";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

interface Profile {
  id: number;
  profile_photo: string | null;
  username: string;
  email: string;
}

export default function EditProfile() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");

    if (!token || !userId) {
      setError("Please login to view your profile.");
      setLoading(false);
      return;
    }

    fetch(`${API_BASE_URL}/api/profile/${userId}`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Could not load profile");
        }
        return response.json();
      })
      .then((data: { user: Profile }) => {
        setUsername(data.user.username);
        setEmail(data.user.email);
        setProfilePhoto(data.user.profile_photo);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }

    setError("");
    setProcessingPhoto(true);
    try {
      const uploadFile = file.size > 1.8 * 1024 * 1024
        ? await compressProfilePhoto(file)
        : file;

      if (uploadFile.size > 2 * 1024 * 1024) {
        throw new Error("This photo is still larger than 2MB after compression. Please choose another photo.");
      }

      setPhotoFile(uploadFile);
      setPhotoPreview(URL.createObjectURL(uploadFile));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not prepare this photo for upload.");
      e.target.value = "";
    } finally {
      setProcessingPhoto(false);
    }
  }

  async function compressProfilePhoto(file: File): Promise<File> {
    const objectUrl = URL.createObjectURL(file);
    try {
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("Could not read this image. Please try a JPG, PNG, or WebP photo."));
        image.src = objectUrl;
      });

      const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Photo compression is not supported in this browser.");

      // Flatten transparency onto white so transparent PNG/WebP photos remain usable as JPEG.
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.86, 0.78, 0.7, 0.62]) {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", quality),
        );
        if (blob && blob.size <= 1.8 * 1024 * 1024) {
          return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, {
            type: "image/jpeg",
            lastModified: Date.now(),
          });
        }
      }
      throw new Error("This photo is still too large after compression. Please choose another photo.");
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (newPassword && newPassword !== confirmPassword) {
      setError("The password do not match.");
      return;
    }
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");

    const formData = new FormData();
    formData.append("_method", "PATCH");
    formData.append("username", username);
    formData.append("email", email);

    if (newPassword) {
      formData.append("password", newPassword);
      formData.append("password_confirmation", confirmPassword);
    }

    if (photoFile) formData.append("profile_photo", photoFile);

    if (!token || !userId) {
      setError("Please log in again.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/profile/${userId}`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Could not save profile.");
      }

      const data: { user?: Profile } = await response.json();
      const savedUsername = data.user?.username ?? username;
      setUsername(savedUsername);
      localStorage.setItem("username", savedUsername);
      if (data.user?.profile_photo !== undefined) {
        setProfilePhoto(data.user.profile_photo);
        window.dispatchEvent(
          new CustomEvent("profile-photo-updated", {
            detail: data.user.profile_photo,
          }),
        );
      }

      setPhotoFile(null);
      setPhotoPreview(null);
      if (photoInputRef.current) photoInputRef.current.value = "";
      setNewPassword("");
      setConfirmPassword("");
      alert("Edit profile successfully!");
      navigate("/home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="profile-page">
        <p className="profile-message">Loading profile…</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <section className="profile-card">
        <div className="profile-card-heading">
          <p className="profile-eyebrow">YOUR ACCOUNT</p>
          <h2>Profile settings</h2>
          <p>Keep your account details up to date.</p>
        </div>

        <div className="profile-avatar-wrap">
          <div className="profile-avatar-picker">
            <button
              className="profile-avatar-button"
              type="button"
              onClick={() => photoInputRef.current?.click()}
              aria-label="Change profile photo"
              title="Change profile photo"
            >
              {photoPreview || profilePhoto ? (
                <img
                  className="profile-avatar"
                  src={photoPreview || (profilePhoto!.startsWith("http")
                    ? profilePhoto!
                    : `${API_BASE_URL}/storage/${profilePhoto}`)}
                  alt="Your profile"
                />
              ) : (
                <span className="profile-avatar profile-avatar-placeholder">
                  {username.charAt(0).toUpperCase() || "?"}
                </span>
              )}
              <span className="profile-avatar-overlay">Change photo</span>
            </button>
            <input
              ref={photoInputRef}
              className="profile-photo-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              aria-label="Choose a profile photo"
            />
          </div>
          <div className="profile-photo-control">
            <span className="profile-username">{username}</span>
            <span className="profile-photo-hint">Click your photo to change it</span>
          </div>
        </div>

        <form className="profile-form" onSubmit={handleSubmit}>
          <label className="profile-field">
            <span>Username</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>
          <label className="profile-field">
            <span>Email address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <div className="profile-section-title">
            <h3>Change password</h3>
            <p>Leave these blank if you want to keep your current password.</p>
          </div>
          <label className="profile-field">
            <span>New password</span>
            <input
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </label>
          <label className="profile-field">
            <span>Confirm new password</span>
            <input
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </label>

          {error && (
            <p className="profile-error" role="alert">
              {error}
            </p>
          )}
          <button className="profile-submit" type="submit" disabled={saving || processingPhoto}>
            {processingPhoto ? "Preparing photo…" : saving ? "Saving…" : "Save changes"}
          </button>
        </form>
      </section>
    </div>
  );
}


