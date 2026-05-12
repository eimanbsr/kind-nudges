/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Behavior } from '../types';
import BehaviorCard from './BehaviorCard';
import { BEHAVIORS } from '../constants';

interface GalleryProps {
  behaviors: Behavior[];
  onShare: (behavior: Behavior) => void;
}

export default function Gallery({ behaviors, onShare }: GalleryProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 px-3 md:px-12 pb-12">
      {behaviors.map((behavior) => (
        <div key={behavior.id} data-category={behavior.category} className="h-full">
          <BehaviorCard 
            behavior={behavior} 
            onShare={onShare} 
          />
        </div>
      ))}
    </div>
  );
}
