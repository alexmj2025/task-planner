import { supabase } from '../lib/supabase';
import type { Tag, TagColor } from '../types';

interface TagRow {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

function rowToTag(row: TagRow): Tag {
  return {
    id: row.id,
    name: row.name,
    color: row.color as TagColor,
  };
}

export const tagService = {
  async fetchAll(): Promise<Tag[]> {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('tags')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Failed to fetch tags:', error);
      throw error;
    }

    return (data ?? []).map(rowToTag);
  },

  async create(tag: Tag): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('tags').insert({
      id: tag.id,
      name: tag.name,
      color: tag.color,
    });

    if (error) {
      console.error('Failed to create tag:', error);
      throw error;
    }
  },

  async delete(tagId: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('tags').delete().eq('id', tagId);
    if (error) {
      console.error('Failed to delete tag:', error);
      throw error;
    }
  },
};
