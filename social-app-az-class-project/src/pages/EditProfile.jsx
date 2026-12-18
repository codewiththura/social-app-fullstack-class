import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { usePosts } from "../context/PostContext";
import { API_URL, authFetch } from "../services/api";

const DEFAULT_AVATAR =
  "https://unsplash.com/photos/ZHvM3XIOHoE/download?force=true&w=640";

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const { loadPosts } = usePosts();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    username: "",
    email: "",
    bio: "",
    avatarUrl: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?._id) return;

    authFetch(`${API_URL}/users/${user._id}`)
      .then((response) => response.json())
      .then((result) => {
        setProfile({
          name: result.name || "",
          username: result.username || "",
          email: result.email || "",
          bio: result.bio || "",
          avatarUrl: result.avatarUrl || "",
        });
      })
      .catch((err) => {
        console.error(err);
      });
  }, [user?._id]);

  const handleOnChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const uploadProfilePhoto = async (userId, file) => {
    const formData = new FormData();
    formData.append("photo", file);

    const response = await authFetch(`${API_URL}/users/${userId}/photo`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to upload profile photo");
    }

    const data = await response.json();
    return data;
  };

  const handleOnSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await authFetch(`${API_URL}/users/${user._id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: profile.name,
          username: profile.username,
          email: profile.email,
          bio: profile.bio,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      let updatedUser = await response.json();

      if (imageFile) {
        const photoResult = await uploadProfilePhoto(user._id, imageFile);
        if (photoResult.user) {
          updatedUser = photoResult.user;
        } else if (photoResult.avatarUrl) {
          updatedUser = { ...updatedUser, avatarUrl: photoResult.avatarUrl };
        }
      }

      updateUser(updatedUser);
      await loadPosts();
      navigate("/profile");
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const currentAvatarSrc = previewUrl || profile.avatarUrl || DEFAULT_AVATAR;

  return (
    <div className="border border-gray-200 rounded-lg max-w-xl mx-auto my-4 p-6 bg-white">
      <h1 className="text-2xl font-bold mb-4">Edit Profile</h1>

      {error && (
        <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded">
          {error}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleOnSubmit}>
        <div className="flex items-center gap-4">
          <img
            src={currentAvatarSrc}
            alt="Profile Preview"
            className="w-16 h-16 rounded-full object-cover border border-gray-300"
          />
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">
              Profile Photo
            </label>
            <input
              type="file"
              accept="image/*"
              className="w-full border border-gray-200 rounded-md p-2 text-sm"
              onChange={handleImageChange}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Name</label>
          <input
            type="text"
            name="name"
            value={profile.name}
            onChange={handleOnChange}
            required
            className="w-full border border-gray-200 rounded-md p-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Username</label>
          <input
            type="text"
            name="username"
            value={profile.username}
            onChange={handleOnChange}
            required
            className="w-full border border-gray-200 rounded-md p-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            name="email"
            value={profile.email}
            onChange={handleOnChange}
            required
            className="w-full border border-gray-200 rounded-md p-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Bio</label>
          <textarea
            name="bio"
            rows="3"
            value={profile.bio}
            onChange={handleOnChange}
            placeholder="Write something about yourself..."
            className="w-full border border-gray-300 rounded-md shadow-sm p-3 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          ></textarea>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="border border-gray-300 text-gray-700 px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
