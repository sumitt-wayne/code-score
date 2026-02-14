import React from 'react';

// React component with deep nesting
export const UserProfile: React.FC<{ user: any }> = ({ user }) => {
  return (
    <div>
      {user ? (
        <div>
          {user.isActive ? (
            <div>
              {user.isPremium ? (
                <div>
                  {user.hasAvatar ? (
                    <img src={user.avatar} alt="Avatar" />
                  ) : (
                    <div>No Avatar</div>
                  )}
                </div>
              ) : (
                <div>Free User</div>
              )}
            </div>
          ) : (
            <div>Inactive User</div>
          )}
        </div>
      ) : (
        <div>No User</div>
      )}
    </div>
  );
};
