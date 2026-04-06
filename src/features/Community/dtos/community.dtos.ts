import { z } from "zod";
import { POST_CATEGORIES, POST_TAGS } from "../enums/community.enum";

//////////////////////////////////////////////////////
// CREATE POST (with AI-generated category & tags)
//////////////////////////////////////////////////////

export const createPostSchema = z.object({
  content: z.string().min(1, "Post content cannot be empty").max(1000, "Content is too long"),
  category: z.nativeEnum(POST_CATEGORIES).nullable().optional(),
  tags: z.array(z.enum(POST_TAGS)).optional(),
  mediaUrls: z.array(z.string().url("Invalid media URL")).optional(),
});

export type CreatePostDto = z.infer<typeof createPostSchema>;

//////////////////////////////////////////////////////
// CREATE COMMENT
//////////////////////////////////////////////////////

export const createCommentSchema = z.object({
  content: z.string().min(1, "Comment content cannot be empty"),
  parentId: z.string().uuid("Invalid parent comment ID").optional(),
  mediaUrls: z.array(z.string().url("Invalid media URL")).optional(),
});

export type CreateCommentDto = z.infer<typeof createCommentSchema>;

//////////////////////////////////////////////////////
// PAGINATION
//////////////////////////////////////////////////////

export interface GetCommunityPostsParamsDto {
  skip?: number;
  take?: number;
}
