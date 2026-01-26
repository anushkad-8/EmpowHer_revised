/**
 * MongoDB helper functions
 * Provides convenient methods for common database operations
 */

import { getCollection, getDatabase } from './init';
import { ObjectId } from 'mongodb';

// Convert MongoDB document to camelCase
export function toCamelCase(doc: any): any {
  if (!doc) return null;
  if (Array.isArray(doc)) {
    return doc.map(toCamelCase);
  }
  
  const result: any = {};
  for (const [key, value] of Object.entries(doc)) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    result[camelKey] = value;
  }
  return result;
}

// Convert camelCase to MongoDB snake_case
export function toSnakeCase(obj: any): any {
  if (!obj) return null;
  if (Array.isArray(obj)) {
    return obj.map(toSnakeCase);
  }
  
  const result: any = {};
  for (const [key, value] of Object.entries(obj)) {
    const snakeKey = key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
    result[snakeKey] = value;
  }
  return result;
}

// Helper to convert string ID to ObjectId
export function toObjectId(id: string | ObjectId): ObjectId {
  if (id instanceof ObjectId) return id;
  if (!ObjectId.isValid(id)) throw new Error('Invalid ObjectId');
  return new ObjectId(id);
}

// Helper to convert ObjectId to string
export function toStringId(id: ObjectId | string): string {
  if (typeof id === 'string') return id;
  return id.toString();
}
