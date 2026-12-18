import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";
import { usePosts } from "../context/PostContext";
import { API_URL, authFetch } from "../services/api";

const DEFAULT_AVATAR =
  "https://unsplash.com/photos/ZHvM3XIOHoE/download?force=true&w=640";

function Profile() {
  const { id } = useParams();
  const { user: currentUser, isAuthenticated } = useAuth();
  const { posts } = usePosts();

  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const profileId = id || currentUser?._id;

  useEffect(() => {
    if (!profileId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    authFetch(`${API_URL}/users/${profileId}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("User not found");
        }
        return response.json();
      })
      .then((data) => {
        setProfileUser(data);
      })
      .catch((err) => {
        console.error(err);
        setError("Could not load profile.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [profileId]);

  if (loading) {
    return <div className="max-w-3xl mx-auto p-4">Loading...</div>;
  }

  if (error || !profileUser) {
    return (
      <div className="max-w-3xl mx-auto p-4">
        <div className="text-center p-8 border border-dashed border-gray-300">
          {error || "Profile not found"}
        </div>
      </div>
    );
  }

  const isOwnProfile = isAuthenticated && currentUser?._id === profileUser?._id;

  const userPosts = posts.filter(
    (post) => post.author?._id === profileUser?._id,
  );

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="bg-white border border-gray-300 rounded-lg p-6 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={profileUser.avatarUrl || DEFAULT_AVATAR}
              alt={profileUser.name}
              className="w-20 h-20 rounded-full object-cover border border-gray-300"
            />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {profileUser.name}
              </h1>
              {profileUser.username && (
                <p className="text-sm text-gray-500">@{profileUser.username}</p>
              )}
              <p className="text-sm text-gray-500 mt-1">{profileUser.email}</p>
            </div>
          </div>

          {isOwnProfile && (
            <Link
              to="/edit-profile"
              className="bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700"
            >
              Edit Profile
            </Link>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200">
          <h2 className="text-sm font-semibold text-gray-700 mb-1">Bio</h2>
          <p className="text-sm text-gray-600">
            {profileUser.bio || "No bio yet."}
          </p>
        </div>
      </div>

      <h2 className="text-lg text-gray-700 font-bold mb-4">
        Posts ({userPosts.length})
      </h2>

      {userPosts.length === 0 ? (
        <div className="text-center p-8 border border-dashed border-gray-300">
          No posts yet
        </div>
      ) : (
        userPosts.map((post) => (
          <PostCard
            id={post._id}
            key={post._id}
            author={post.author}
            title={post.title}
            description={post.body}
            imageUrl={post.imageUrl}
            showDetailsLink={true}
            likeCounts={post.likesCount}
            initialIsLiked={post.isLiked}
            initialIsSaved={post.isSaved}
          />
        ))
      )}
    </div>
  );
}

export default Profile;
