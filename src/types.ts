/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Behavior {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl?: string; // If present, it's a video card
  type: 'video' | 'image';
  category: string;
  tags?: string[];
}
