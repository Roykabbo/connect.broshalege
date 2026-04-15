-- CreateEnum
CREATE TYPE "GroupMemberRole" AS ENUM ('MEMBER', 'CR');

-- CreateEnum
CREATE TYPE "GroupStatus" AS ENUM ('ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CalendarEventType" AS ENUM ('HOLIDAY', 'EXAM_PERIOD', 'UNIVERSITY_EVENT', 'DEADLINE', 'NOTICE', 'CLASS_SCHEDULED', 'CLASS_RESCHEDULED', 'CLASS_CANCELLED', 'ASSIGNMENT_DUE', 'EXAM', 'CUSTOM');

-- CreateEnum
CREATE TYPE "CalendarEventSource" AS ENUM ('INSTITUTION', 'GROUP');

-- CreateEnum
CREATE TYPE "NotificationPriority" AS ENUM ('NORMAL', 'HIGH');

-- AlterEnum
ALTER TYPE "MembershipRole" ADD VALUE 'CR';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NotificationType" ADD VALUE 'CR_ASSIGNED';
ALTER TYPE "NotificationType" ADD VALUE 'CALENDAR_EVENT_CREATED';
ALTER TYPE "NotificationType" ADD VALUE 'CLASS_CANCELLED';
ALTER TYPE "NotificationType" ADD VALUE 'CLASS_RESCHEDULED';
ALTER TYPE "NotificationType" ADD VALUE 'GROUP_ANNOUNCEMENT';
ALTER TYPE "NotificationType" ADD VALUE 'EVENT_REMINDER';

-- CreateTable
CREATE TABLE "groups" (
    "id" TEXT NOT NULL,
    "institution_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "batch" TEXT NOT NULL,
    "status" "GroupStatus" NOT NULL DEFAULT 'ACTIVE',
    "cr_user_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "group_members" (
    "id" TEXT NOT NULL,
    "group_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "role" "GroupMemberRole" NOT NULL DEFAULT 'MEMBER',
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "group_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calendar_events" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "event_type" "CalendarEventType" NOT NULL,
    "source" "CalendarEventSource" NOT NULL,
    "institution_id" TEXT,
    "group_id" TEXT,
    "created_by" TEXT NOT NULL,
    "start_datetime" TIMESTAMP(3) NOT NULL,
    "end_datetime" TIMESTAMP(3),
    "is_all_day" BOOLEAN NOT NULL DEFAULT false,
    "is_recurring" BOOLEAN NOT NULL DEFAULT false,
    "recurrence_rule" TEXT,
    "recurrence_end" TIMESTAMP(3),
    "original_event_id" TEXT,
    "attachment_url" TEXT,
    "attachment_name" TEXT,
    "room_number" TEXT,
    "teacher_name" TEXT,
    "subject_name" TEXT,
    "notification_sent" BOOLEAN NOT NULL DEFAULT false,
    "notification_priority" "NotificationPriority" NOT NULL DEFAULT 'NORMAL',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "calendar_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "group_posts" (
    "id" TEXT NOT NULL,
    "group_id" TEXT NOT NULL,
    "author_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "is_announcement" BOOLEAN NOT NULL DEFAULT false,
    "is_pinned" BOOLEAN NOT NULL DEFAULT false,
    "pin_order" INTEGER,
    "attachments" TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "group_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "group_comments" (
    "id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "group_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "group_post_likes" (
    "id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "group_post_likes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cr_lounges" (
    "id" TEXT NOT NULL,
    "institution_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cr_lounges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cr_lounge_messages" (
    "id" TEXT NOT NULL,
    "lounge_id" TEXT NOT NULL,
    "sender_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cr_lounge_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "groups_institution_id_idx" ON "groups"("institution_id");

-- CreateIndex
CREATE INDEX "groups_institution_id_status_idx" ON "groups"("institution_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "groups_institution_id_department_batch_key" ON "groups"("institution_id", "department", "batch");

-- CreateIndex
CREATE INDEX "group_members_group_id_idx" ON "group_members"("group_id");

-- CreateIndex
CREATE INDEX "group_members_user_id_idx" ON "group_members"("user_id");

-- CreateIndex
CREATE INDEX "group_members_group_id_role_idx" ON "group_members"("group_id", "role");

-- CreateIndex
CREATE UNIQUE INDEX "group_members_group_id_user_id_key" ON "group_members"("group_id", "user_id");

-- CreateIndex
CREATE INDEX "calendar_events_institution_id_start_datetime_idx" ON "calendar_events"("institution_id", "start_datetime");

-- CreateIndex
CREATE INDEX "calendar_events_group_id_start_datetime_idx" ON "calendar_events"("group_id", "start_datetime");

-- CreateIndex
CREATE INDEX "calendar_events_created_by_idx" ON "calendar_events"("created_by");

-- CreateIndex
CREATE INDEX "calendar_events_start_datetime_idx" ON "calendar_events"("start_datetime");

-- CreateIndex
CREATE INDEX "calendar_events_event_type_idx" ON "calendar_events"("event_type");

-- CreateIndex
CREATE INDEX "group_posts_group_id_idx" ON "group_posts"("group_id");

-- CreateIndex
CREATE INDEX "group_posts_group_id_is_pinned_idx" ON "group_posts"("group_id", "is_pinned");

-- CreateIndex
CREATE INDEX "group_posts_group_id_created_at_idx" ON "group_posts"("group_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "group_comments_post_id_idx" ON "group_comments"("post_id");

-- CreateIndex
CREATE INDEX "group_post_likes_post_id_idx" ON "group_post_likes"("post_id");

-- CreateIndex
CREATE UNIQUE INDEX "group_post_likes_post_id_user_id_key" ON "group_post_likes"("post_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "cr_lounges_institution_id_key" ON "cr_lounges"("institution_id");

-- CreateIndex
CREATE INDEX "cr_lounge_messages_lounge_id_idx" ON "cr_lounge_messages"("lounge_id");

-- CreateIndex
CREATE INDEX "cr_lounge_messages_lounge_id_created_at_idx" ON "cr_lounge_messages"("lounge_id", "created_at" DESC);

-- AddForeignKey
ALTER TABLE "groups" ADD CONSTRAINT "groups_institution_id_fkey" FOREIGN KEY ("institution_id") REFERENCES "institutions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "groups" ADD CONSTRAINT "groups_cr_user_id_fkey" FOREIGN KEY ("cr_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_members" ADD CONSTRAINT "group_members_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_members" ADD CONSTRAINT "group_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calendar_events" ADD CONSTRAINT "calendar_events_institution_id_fkey" FOREIGN KEY ("institution_id") REFERENCES "institutions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calendar_events" ADD CONSTRAINT "calendar_events_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calendar_events" ADD CONSTRAINT "calendar_events_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calendar_events" ADD CONSTRAINT "calendar_events_original_event_id_fkey" FOREIGN KEY ("original_event_id") REFERENCES "calendar_events"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_posts" ADD CONSTRAINT "group_posts_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_posts" ADD CONSTRAINT "group_posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_comments" ADD CONSTRAINT "group_comments_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "group_posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_comments" ADD CONSTRAINT "group_comments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_post_likes" ADD CONSTRAINT "group_post_likes_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "group_posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_post_likes" ADD CONSTRAINT "group_post_likes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cr_lounges" ADD CONSTRAINT "cr_lounges_institution_id_fkey" FOREIGN KEY ("institution_id") REFERENCES "institutions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cr_lounge_messages" ADD CONSTRAINT "cr_lounge_messages_lounge_id_fkey" FOREIGN KEY ("lounge_id") REFERENCES "cr_lounges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cr_lounge_messages" ADD CONSTRAINT "cr_lounge_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
