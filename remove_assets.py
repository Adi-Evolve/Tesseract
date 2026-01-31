#!/usr/bin/env python3
"""
Remove all asset dependencies from TRAINING_DATASET.json
Replace assets with real-time generated shapes
"""

import json
from pathlib import Path

def convert_asset_to_shape(obj):
    """Convert asset-based object to real-time shape"""
    asset_to_shape_map = {
        # Physics assets
        'copper_coil_side_view': {'type': 'spring', 'coils': 8, 'length': 80, 'amplitude': 15, 'stroke': '#d97706', 'strokeWidth': 3},
        'bar_magnet': {'type': 'rect', 'width': 80, 'height': 20, 'fill': '#ef4444', 'stroke': '#000', 'strokeWidth': 2},
        'magnetic_field_overlay': {'type': 'wave', 'wavelength': 40, 'amplitude': 10, 'length': 150, 'stroke': '#06b6d4', 'strokeWidth': 2, 'opacity': 0.5},
        'lightbulb_off': {'type': 'circle', 'radius': 15, 'fill': '#fef3c7', 'stroke': '#92400e', 'strokeWidth': 2},
        'lightbulb_on': {'type': 'circle', 'radius': 15, 'fill': '#fbbf24', 'stroke': '#92400e', 'strokeWidth': 2},
        'cannon': {'type': 'polygon', 'points': [-30, 0, -30, 20, 30, 10, 30, 0], 'fill': '#1f2937', 'stroke': '#000'},
        'target_board': {'type': 'circle', 'radius': 30, 'fill': '#fff', 'stroke': '#ef4444', 'strokeWidth': 3},
        'cannonball': {'type': 'circle', 'radius': 10, 'fill': '#000', 'stroke': '#374151'},
        
        # Biological assets
        'heart': {'type': 'complex_shape', 'shape': 'heart', 'size': 40, 'fill': '#ef4444', 'stroke': '#991b1b'},
        'lung': {'type': 'ellipse', 'radiusX': 30, 'radiusY': 50, 'fill': '#fca5a5', 'stroke': '#dc2626'},
        'kidney': {'type': 'ellipse', 'radiusX': 25, 'radiusY': 35, 'fill': '#991b1b', 'stroke': '#7f1d1d'},
        'blood_vessel': {'type': 'line', 'points': [0, 0, 100, 0], 'stroke': '#ef4444', 'strokeWidth': 8},
        'cell': {'type': 'complex_shape', 'shape': 'cell', 'width': 40, 'height': 40, 'fill': '#a5f3fc', 'stroke': '#0891b2'},
        'dna': {'type': 'complex_shape', 'shape': 'dna', 'height': 100, 'turns': 2, 'stroke': '#3b82f6', 'fill': '#ef4444'},
        'neuron': {'type': 'complex_shape', 'shape': 'cell', 'width': 60, 'height': 40, 'fill': '#fef3c7', 'stroke': '#d97706'},
        'synapse': {'type': 'circle', 'radius': 8, 'fill': '#8b5cf6', 'stroke': '#5b21b6'},
        'mitochondria': {'type': 'ellipse', 'radiusX': 20, 'radiusY': 10, 'fill': '#f97316', 'stroke': '#c2410c'},
        
        # Chemistry assets
        'atom': {'type': 'complex_shape', 'shape': 'atom', 'radius': 30, 'electrons': 3, 'fill': '#fbbf24', 'stroke': '#3b82f6'},
        'molecule': {'type': 'complex_shape', 'shape': 'molecule'},
        'beaker': {'type': 'polygon', 'points': [-30, -40, -25, 40, 25, 40, 30, -40], 'fill': 'rgba(59, 130, 246, 0.3)', 'stroke': '#1e40af', 'strokeWidth': 2},
        'flask': {'type': 'polygon', 'points': [-10, -50, -10, -20, -30, 20, 30, 20, 10, -20, 10, -50], 'fill': 'rgba(59, 130, 246, 0.2)', 'stroke': '#1e40af'},
        'electron': {'type': 'particle', 'radius': 4, 'fill': '#3b82f6', 'glow': 8},
        'proton': {'type': 'particle', 'radius': 5, 'fill': '#ef4444', 'glow': 8},
        'neutron': {'type': 'particle', 'radius': 5, 'fill': '#6b7280', 'glow': 5},
        
        # Generic objects
        'ball': {'type': 'circle', 'radius': 15, 'fill': '#f97316', 'stroke': '#c2410c', 'strokeWidth': 2},
        'spring': {'type': 'spring', 'coils': 10, 'length': 100, 'amplitude': 10, 'stroke': '#6b7280', 'strokeWidth': 2},
        'pendulum_bob': {'type': 'circle', 'radius': 12, 'fill': '#1f2937', 'stroke': '#000'},
        'string': {'type': 'line', 'points': [0, 0, 0, 100], 'stroke': '#000', 'strokeWidth': 2},
        'ground': {'type': 'rect', 'width': 800, 'height': 50, 'fill': '#2d3436', 'stroke': '#000'},
        'wall': {'type': 'rect', 'width': 20, 'height': 200, 'fill': '#6b7280', 'stroke': '#000'},
        
        # Math/Physics diagrams
        'coordinate_axis': {'type': 'line', 'points': [-200, 0, 200, 0], 'stroke': '#000', 'strokeWidth': 2},
        'grid': {'type': 'grid', 'width': 400, 'height': 400, 'spacing': 20, 'stroke': '#d1d5db', 'strokeWidth': 1},
    }
    
    if obj.get('type') == 'asset' and 'asset' in obj:
        asset_name = obj['asset']
        shape_data = asset_to_shape_map.get(asset_name, {
            'type': 'circle',
            'radius': 20,
            'fill': '#3b82f6',
            'stroke': '#1e40af',
            'strokeWidth': 2
        })
        
        # Preserve original properties
        new_obj = {
            'id': obj['id'],
            **shape_data,
            'x': obj['x'],
            'y': obj['y'],
        }
        
        # Preserve scale, rotation, opacity if present
        if 'scale' in obj:
            new_obj['scale'] = obj['scale']
        if 'rotation' in obj:
            new_obj['rotation'] = obj['rotation']
        if 'opacity' in obj:
            new_obj['opacity'] = obj['opacity']
        if 'label' in obj:
            new_obj['label'] = obj['label']
            
        return new_obj
    
    # Remove 'image' type assets
    if obj.get('type') == 'image' and 'asset' in obj:
        # Convert to appropriate visualization
        if 'field' in obj['id'] or 'magnetic' in obj['id']:
            return {
                'id': obj['id'],
                'type': 'wave',
                'wavelength': 40,
                'amplitude': 15,
                'length': 150,
                'stroke': '#06b6d4',
                'strokeWidth': 2,
                'opacity': obj.get('opacity', 0.5),
                'x': obj['x'],
                'y': obj['y']
            }
    
    return obj


def process_dataset(input_path='TRAINING_DATASET.json', output_path='TRAINING_DATASET.json'):
    """Process dataset to remove assets"""
    
    print("🔄 Loading dataset...")
    with open(input_path, 'r', encoding='utf-8') as f:
        dataset = json.load(f)
    
    print(f"📊 Processing {len(dataset['examples'])} examples...\n")
    
    converted_count = 0
    removed_count = 0
    
    for example in dataset['examples']:
        if 'objects' in example:
            new_objects = []
            for obj in example['objects']:
                converted = convert_asset_to_shape(obj)
                
                # Track conversions
                if obj.get('type') == 'asset':
                    converted_count += 1
                    print(f"  ✓ Converted asset '{obj.get('asset', 'unknown')}' to '{converted['type']}'")
                elif obj.get('type') == 'image':
                    removed_count += 1
                    print(f"  ✓ Converted image asset to wave visualization")
                
                new_objects.append(converted)
            
            example['objects'] = new_objects
    
    # Update dataset info
    dataset['dataset_info']['date_updated'] = '2026-01-08'
    dataset['dataset_info']['description'] += ' [Assets removed - all objects now generated in real-time]'
    
    print(f"\n💾 Saving updated dataset...")
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(dataset, f, indent=2, ensure_ascii=False)
    
    print(f"\n✅ Dataset processing complete!")
    print(f"   📦 Converted {converted_count} asset objects to real-time shapes")
    print(f"   🗑️  Converted {removed_count} image overlays to visualizations")
    print(f"   💾 Saved to: {output_path}")
    print(f"\n🎨 All objects now render in real-time using shape-renderer.js")


if __name__ == '__main__':
    process_dataset()
