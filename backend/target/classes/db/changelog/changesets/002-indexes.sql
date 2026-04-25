--liquibase formatted sql

--changeset commune:002-indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);

CREATE INDEX idx_communities_slug ON communities(slug);
CREATE INDEX idx_communities_created_by ON communities(created_by);
CREATE INDEX idx_communities_category ON communities(category);
CREATE INDEX idx_communities_created_at ON communities(created_at DESC);

CREATE INDEX idx_community_members_community ON community_members(community_id);
CREATE INDEX idx_community_members_user ON community_members(user_id);
CREATE INDEX idx_community_members_community_created ON community_members(community_id, joined_at DESC);

CREATE INDEX idx_activities_community ON activities(community_id);
CREATE INDEX idx_activities_user ON activities(user_id);
CREATE INDEX idx_activities_community_created ON activities(community_id, created_at DESC);

CREATE INDEX idx_invite_tokens_token ON invite_tokens(token);
CREATE INDEX idx_invite_tokens_community ON invite_tokens(community_id);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
