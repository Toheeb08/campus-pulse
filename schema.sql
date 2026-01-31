
-- CampusPulse Updated SQL Schema (v2)

CREATE TYPE institution_type AS ENUM ('UNIVERSITY', 'POLYTECHNIC', 'COLLEGE');
CREATE TYPE source_type AS ENUM ('OFFICIAL', 'EDUCATION_BLOG');
CREATE TYPE raw_item_status AS ENUM ('PENDING', 'PROCESSED', 'FAILED');
CREATE TYPE verification_status AS ENUM ('OFFICIAL_CONFIRMED', 'MEDIA_REPORT', 'UNVERIFIED');
CREATE TYPE notification_platform AS ENUM ('WHATSAPP', 'PUSH');

CREATE TABLE institutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    short_name TEXT UNIQUE NOT NULL,
    official_website TEXT NOT NULL,
    type institution_type NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    source_type source_type DEFAULT 'OFFICIAL',
    last_scraped TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE raw_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    raw_html TEXT,
    url TEXT UNIQUE NOT NULL,
    status raw_item_status DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    raw_item_id UUID REFERENCES raw_items(id),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    whatsapp_snippet TEXT,
    push_snippet TEXT,
    key_facts JSONB, -- List of bullet points
    next_steps TEXT,
    slug TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    verification_status verification_status DEFAULT 'UNVERIFIED',
    verification_notes TEXT,
    image_url TEXT,
    published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    sent_status BOOLEAN DEFAULT FALSE,
    platform notification_platform NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE
);
