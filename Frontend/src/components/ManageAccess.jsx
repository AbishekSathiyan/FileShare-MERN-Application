import React, { useState, useEffect } from "react";
import axios from "axios";

// Icon components
const UsersIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
  </svg>
);

const UserPlusIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
  </svg>
);

const TrashIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
  </svg>
);

const LoadingSpinner = () => (
  <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent"></div>
);

const CloseIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
  </svg>
);

export default function ManageAccess({ file, onClose }) {
  const [usersWithAccess, setUsersWithAccess] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [userSearchResults, setUserSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [addingUser, setAddingUser] = useState(false);

  // Fetch users with access to this file
  const fetchUsersWithAccess = async (fileId) => {
    try {
      setLoadingUsers(true);
      console.log('Fetching users for file:', fileId);
      
      const response = await axios.get(`http://localhost:5000/api/files/${fileId}/users`);
      
      if (response.data.success) {
        console.log('Users fetched successfully:', response.data.users);
        setUsersWithAccess(response.data.users || []);
      } else {
        console.error('Failed to fetch users:', response.data.message);
        setUsersWithAccess([]);
        alert('Failed to fetch users: ' + response.data.message);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      
      if (error.response?.status === 403) {
        alert('Access denied: You do not have permission to manage this file');
      } else if (error.response?.status === 404) {
        alert('File not found');
      } else {
        alert('Error fetching users: ' + (error.response?.data?.message || error.message));
      }
      
      setUsersWithAccess([]);
      onClose(); // Close modal on error
    } finally {
      setLoadingUsers(false);
    }
  };

  // Search users by email/name
  const searchUsers = async (query) => {
    if (!query || query.length < 2) {
      setUserSearchResults([]);
      return;
    }

    try {
      setSearchLoading(true);
      const response = await axios.get(`http://localhost:5000/api/files/users/search?query=${encodeURIComponent(query)}`);
      
      if (response.data.success) {
        setUserSearchResults(response.data.users || []);
      }
    } catch (error) {
      console.error('Error searching users:', error);
      setUserSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // Add user to file access
  const handleAddUser = async (email, fileId) => {
    if (!email) {
      alert('Please enter an email address');
      return;
    }

    try {
      setAddingUser(true);
      const response = await axios.post(`http://localhost:5000/api/files/${fileId}/users`, {
        email: email,
        permission: 'view' // default permission
      });

      if (response.data.success) {
        // Refresh the users list
        await fetchUsersWithAccess(fileId);
        setNewUserEmail('');
        setUserSearchResults([]);
      } else {
        alert('Failed to add user: ' + response.data.message);
      }
    } catch (error) {
      console.error('Error adding user:', error);
      alert(error.response?.data?.message || 'Error adding user. Please try again.');
    } finally {
      setAddingUser(false);
    }
  };

  // Remove user from file access
  const handleRemoveUser = async (userId, fileId) => {
    if (!confirm('Are you sure you want to remove this user\'s access?')) {
      return;
    }

    try {
      const response = await axios.delete(`http://localhost:5000/api/files/${fileId}/users/${userId}`);

      if (response.data.success) {
        // Refresh the users list
        await fetchUsersWithAccess(fileId);
      } else {
        alert('Failed to remove user: ' + response.data.message);
      }
    } catch (error) {
      console.error('Error removing user:', error);
      alert('Error removing user. Please try again.');
    }
  };

  // Update user permission
  const handlePermissionChange = async (userId, fileId, newPermission) => {
    try {
      const response = await axios.put(`http://localhost:5000/api/files/${fileId}/users/${userId}`, {
        permission: newPermission
      });

      if (response.data.success) {
        // Refresh the users list
        await fetchUsersWithAccess(fileId);
      } else {
        alert('Failed to update permission: ' + response.data.message);
      }
    } catch (error) {
      console.error('Error updating permission:', error);
      alert('Error updating permission. Please try again.');
    }
  };

  // Load users when component mounts
  useEffect(() => {
    if (file) {
      const fileId = file._id || file.id;
      if (typeof fileId === 'string') {
        fetchUsersWithAccess(fileId);
      }
    }
  }, [file]);

  if (!file) return null;

  const fileId = file._id || file.id;
  const activeUsers = usersWithAccess.filter(user => user.status === 'active');
  const expiredUsers = usersWithAccess.filter(user => user.status === 'expired');

  const getUserAvatar = (user) => {
    if (user.avatar) return user.avatar;
    if (user.name) return user.name.substring(0, 2).toUpperCase();
    if (user.email) return user.email.substring(0, 2).toUpperCase();
    return 'U';
  };

  const getUserName = (user) => {
    return user.name || user.email.split('@')[0] || 'User';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Manage Access</h3>
              <p className="text-gray-600 mt-1">File: {file.name}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              <CloseIcon />
            </button>
          </div>

          {/* Add User Section */}
          <div className="bg-blue-50 p-4 rounded-xl mb-6">
            <h4 className="font-semibold text-blue-900 mb-3">Add People</h4>
            
            {/* User Search */}
            <div className="mb-3">
              <input
                type="text"
                placeholder="Search users by email or name..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                onChange={(e) => {
                  const query = e.target.value;
                  if (query.length >= 2) {
                    searchUsers(query);
                  } else {
                    setUserSearchResults([]);
                  }
                }}
              />
            </div>

            {/* Search Results */}
            {searchLoading && (
              <div className="flex justify-center py-2">
                <LoadingSpinner />
              </div>
            )}

            {userSearchResults.length > 0 && (
              <div className="space-y-2 mb-3">
                <p className="text-sm text-blue-700 font-medium">Search Results:</p>
                {userSearchResults.map((user) => (
                  <div key={user._id} className="flex items-center justify-between p-2 bg-white border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {user.avatar || user.name?.substring(0, 2).toUpperCase() || user.email.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{user.name || 'User'}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddUser(user.email, fileId)}
                      disabled={addingUser}
                      className="px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {addingUser ? 'Adding...' : 'Add'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Manual Email Input */}
            <div className="flex gap-2">
              <input
                type="email"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder="Or enter email address manually"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                onClick={() => handleAddUser(newUserEmail, fileId)}
                disabled={addingUser}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <UserPlusIcon className="w-4 h-4" />
                {addingUser ? 'Adding...' : 'Add'}
              </button>
            </div>
          </div>

          {/* Users List */}
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">
                People with access ({activeUsers.length})
              </h4>
              
              {loadingUsers ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner />
                </div>
              ) : activeUsers.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <UsersIcon className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                  <p>No users have access to this file</p>
                  <p className="text-sm mt-1">Add users using the form above</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeUsers.map((user) => (
                    <div key={user._id || user.id} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {getUserAvatar(user)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{getUserName(user)}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                          <p className="text-xs text-gray-400">
                            Added: {new Date(user.accessDate || user.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {/* Permission Dropdown */}
                        <select
                          value={user.permission || 'view'}
                          onChange={(e) => handlePermissionChange(user._id || user.id, fileId, e.target.value)}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="view">Can view</option>
                          <option value="download">Can download</option>
                          <option value="edit">Can edit</option>
                        </select>
                        
                        {/* Remove User */}
                        <button
                          onClick={() => handleRemoveUser(user._id || user.id, fileId)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove access"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Expired Access */}
            {expiredUsers.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 text-red-600">
                  Expired Access ({expiredUsers.length})
                </h4>
                <div className="space-y-2">
                  {expiredUsers.map((user) => (
                    <div key={user._id || user.id} className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-red-400 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                          {getUserAvatar(user)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-700">{getUserName(user)}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                      </div>
                      <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                        Expired
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Access Statistics */}
            <div className="bg-gray-50 p-4 rounded-xl">
              <h4 className="font-semibold text-gray-900 mb-2">Access Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Total users with access:</p>
                  <p className="font-semibold text-lg">{activeUsers.length}</p>
                </div>
                <div>
                  <p className="text-gray-600">File downloads:</p>
                  <p className="font-semibold text-lg">{file.downloadCount || 0}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}