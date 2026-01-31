import json

DATASET_FILE = r'c:\Users\adiin\OneDrive\Desktop\tesseract\TRAINING_DATASET.json'

# Read existing dataset
with open(DATASET_FILE, 'r', encoding='utf-8') as f:
    dataset = json.load(f)

existing_titles = {ex['analysis']['title'].lower() for ex in dataset['examples']}
print(f"Starting with {len(existing_titles)} examples.")

# New examples to add from user's message
new_examples = [
    {
        "analysis": {
            "title": "Refraction & Dispersion through a Prism",
            "category": "physics (optics)",
            "description": "Visualizing Snell's Law and dispersion, showing how different wavelengths of light bend at different angles to create a spectrum.",
            "formula": "n₁sin(θ₁) = n₂sin(θ₂) | n(red) < n(violet)",
            "duration": 100,
            "elements": ["light_source", "white_beam", "glass_prism", "normal_line", "refracted_beams", "spectrum_screen"],
            "process_flow": [
                {"scene": "The Incident Ray", "time_start": 0, "time_end": 20, "description": "A beam of white light travels through air and strikes the glass surface."},
                {"scene": "Interface 1: Refraction", "time_start": 20, "time_end": 45, "description": "Light slows down entering glass, bending TOWARD the normal."},
                {"scene": "Dispersion (Inside Prism)", "time_start": 45, "time_end": 75, "description": "The white beam splits. Violet light bends sharper than red."},
                {"scene": "Interface 2: Exit & Spectrum", "time_start": 75, "time_end": 100, "description": "Light exits, widening the rainbow onto the screen."}
            ]
        },
        "objects": [
            {"id": "prism", "type": "polygon", "points": [300, 400, 450, 150, 600, 400], "fill": "rgba(200, 230, 255, 0.3)", "stroke": "#ffffff", "strokeWidth": 2},
            {"id": "screen", "type": "rect", "x": 750, "y": 200, "width": 10, "height": 400, "fill": "#ffffff"}
        ],
        "animations": [
            {"target": "prism", "type": "fade_in", "start": 0, "duration": 3}
        ],
        "stages": [
            {"title": "Refraction", "start": 0, "end": 45},
            {"title": "Dispersion", "start": 45, "end": 100}
        ],
        "narration": "White light splits into a spectrum through the prism due to wavelength-dependent refraction."
    },
    {
        "analysis": {
            "title": "Rolling Motion: Superposition Principle",
            "category": "mechanics (rotational)",
            "description": "Rolling is the sum of translation and rotation. Top moves at 2v, contact point at 0v.",
            "formula": "v_p = v_cm + (r × ω) | v_contact = 0",
            "duration": 110,
            "elements": ["wheel", "ground", "vectors"],
            "process_flow": [
                {"scene": "Pure Translation", "time_start": 0, "time_end": 25, "description": "All points move forward with velocity v."},
                {"scene": "Pure Rotation", "time_start": 25, "time_end": 50, "description": "Top moves right, bottom moves left."},
                {"scene": "Superposition (Rolling)", "time_start": 50, "time_end": 80, "description": "Combined motion shows contact point at rest."}
            ]
        },
        "objects": [
            {"id": "wheel", "type": "circle", "x": 400, "y": 400, "radius": 100, "stroke": "#cbd5e1", "strokeWidth": 4},
            {"id": "ground", "type": "line", "points": [0, 500, 800, 500], "stroke": "#ffffff", "strokeWidth": 2}
        ],
        "animations": [
            {"target": "wheel", "type": "move", "start": 0, "duration": 25, "toX": 700}
        ],
        "stages": [
            {"title": "Translation", "start": 0, "end": 25},
            {"title": "Rotation", "start": 25, "end": 50},
            {"title": "Rolling", "start": 50, "end": 110}
        ],
        "narration": "Rolling combines translation and rotation, resulting in zero velocity at the contact point."
    },
    {
        "analysis": {
            "title": "Photoelectric Effect Experiment",
            "category": "physics (quantum)",
            "description": "Emission of electrons when light of sufficient frequency strikes metal.",
            "formula": "K_max = hν - Φ",
            "duration": 110,
            "elements": ["metal_plate", "light_source", "electrons"],
            "process_flow": [
                {"scene": "Red Light (Low Frequency)", "time_start": 0, "time_end": 30, "description": "No electrons emitted."},
                {"scene": "Blue Light (High Frequency)", "time_start": 30, "time_end": 60, "description": "Electrons ejected immediately."}
            ]
        },
        "objects": [
            {"id": "plate", "type": "rect", "x": 400, "y": 350, "width": 300, "height": 40, "fill": "#64748b"}
        ],
        "animations": [],
        "stages": [
            {"title": "Threshold", "start": 0, "end": 60}
        ],
        "narration": "Only high frequency light ejects electrons, demonstrating quantum nature."
    },
    {
        "analysis": {
            "title": "The Carnot Cycle",
            "category": "thermodynamics",
            "description": "The most efficient theoretical heat engine cycle.",
            "formula": "η = 1 - (Tc / Th)",
            "duration": 100,
            "elements": ["cylinder", "piston", "pv_graph"],
            "process_flow": [
                {"scene": "Isothermal Expansion", "time_start": 0, "time_end": 25, "description": "Heat absorbed from hot source."},
                {"scene": "Adiabatic Expansion", "time_start": 25, "time_end": 50, "description": "Gas expands without heat exchange."}
            ]
        },
        "objects": [
            {"id": "cylinder", "type": "rect", "x": 150, "y": 300, "width": 100, "height": 200}
        ],
        "animations": [],
        "stages": [
            {"title": "Isothermal Exp", "start": 0, "end": 25}
        ],
        "narration": "The Carnot cycle represents maximum theoretical efficiency."
    },
    {
        "analysis": {
            "title": "Gauss's Law: Electric Flux",
            "category": "physics (electrostatics)",
            "description": "Electric flux through a closed surface equals enclosed charge divided by ε₀.",
            "formula": "Φ = ∮ E · dA = Q_enclosed / ε₀",
            "duration": 90,
            "elements": ["charge", "gaussian_sphere", "field_lines"],
            "process_flow": [
                {"scene": "Charge and Field", "time_start": 0, "time_end": 20, "description": "Point charge radiates field lines."},
                {"scene": "Gaussian Surface", "time_start": 20, "time_end": 65, "description": "Flux independent of radius."}
            ]
        },
        "objects": [
            {"id": "charge", "type": "circle", "x": 400, "y": 300, "radius": 15, "fill": "#ef4444"}
        ],
        "animations": [],
        "stages": [
            {"title": "Flux", "start": 0, "end": 90}
        ],
        "narration": "Gauss's Law relates electric flux to enclosed charge."
    },
    {
        "analysis": {
            "title": "Young's Double Slit Experiment",
            "category": "physics (optics)",
            "description": "Interference pattern demonstrates wave nature of light.",
            "formula": "Bright: Δx = nλ | Dark: Δx = (n + 0.5)λ",
            "duration": 100,
            "elements": ["slits", "screen", "wavefronts"],
            "process_flow": [
                {"scene": "Wave Generation", "time_start": 0, "time_end": 30, "description": "Coherent waves from two slits."},
                {"scene": "Interference", "time_start": 30, "time_end": 100, "description": "Constructive and destructive interference."}
            ]
        },
        "objects": [
            {"id": "barrier", "type": "rect", "x": 200, "y": 0, "width": 10, "height": 600, "fill": "#000000"}
        ],
        "animations": [],
        "stages": [
            {"title": "Interference", "start": 0, "end": 100}
        ],
        "narration": "Double slit experiment proves light's wave nature through interference."
    },
    {
        "analysis": {
            "title": "Motion in Magnetic Field (Lorentz Force)",
            "category": "physics (magnetism)",
            "description": "Charged particle moves in circular path when v ⊥ B.",
            "formula": "F = q(v × B) | r = mv/qB",
            "duration": 85,
            "elements": ["particle", "magnetic_field", "force_vector"],
            "process_flow": [
                {"scene": "Circular Motion", "time_start": 0, "time_end": 85, "description": "Perpendicular force causes circular path."}
            ]
        },
        "objects": [
            {"id": "particle", "type": "circle", "x": 400, "y": 300, "radius": 8, "fill": "#facc15"}
        ],
        "animations": [],
        "stages": [
            {"title": "Lorentz Force", "start": 0, "end": 85}
        ],
        "narration": "Magnetic force on moving charge creates circular motion."
    },
    {
        "analysis": {
            "title": "Ionic Bonding: Formation of NaCl",
            "category": "chemistry (bonding)",
            "description": "Electron transfer from Na to Cl creates ionic bond.",
            "formula": "Na([Ne]3s¹) + Cl([Ne]3s²3p⁵) → Na⁺ + Cl⁻",
            "duration": 90,
            "elements": ["atom_na", "atom_cl", "electron"],
            "process_flow": [
                {"scene": "Electron Transfer", "time_start": 0, "time_end": 40, "description": "Electron jumps from Na to Cl."},
                {"scene": "Lattice Formation", "time_start": 40, "time_end": 90, "description": "Ions form crystal lattice."}
            ]
        },
        "objects": [
            {"id": "na", "type": "circle", "x": 250, "y": 300, "radius": 40, "fill": "#cbd5e1"}
        ],
        "animations": [],
        "stages": [
            {"title": "Ionization", "start": 0, "end": 90}
        ],
        "narration": "Ionic bonding involves complete electron transfer and electrostatic attraction."
    },
    {
        "analysis": {
            "title": "Covalent Bonding: sp³ Hybridization",
            "category": "chemistry (bonding)",
            "description": "Carbon's orbitals remix to form tetrahedral methane.",
            "formula": "C(2s²2p²) → C*(sp³)₄",
            "duration": 100,
            "elements": ["carbon_core", "orbitals", "hydrogen_atoms"],
            "process_flow": [
                {"scene": "Hybridization", "time_start": 0, "time_end": 60, "description": "s and p orbitals merge into sp³."},
                {"scene": "Bonding", "time_start": 60, "time_end": 100, "description": "Tetrahedral methane forms."}
            ]
        },
        "objects": [
            {"id": "carbon", "type": "circle", "x": 400, "y": 300, "radius": 10, "fill": "#000"}
        ],
        "animations": [],
        "stages": [
            {"title": "Hybridization", "start": 0, "end": 100}
        ],
        "narration": "sp³ hybridization creates four equivalent tetrahedral bonds."
    },
    {
        "analysis": {
            "title": "Electrochemistry: The Daniel Cell",
            "category": "chemistry (redox)",
            "description": "Chemical energy converts to electrical energy via redox reactions.",
            "formula": "Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)",
            "duration": 110,
            "elements": ["beaker_zn", "beaker_cu", "electrodes"],
            "process_flow": [
                {"scene": "Oxidation (Anode)", "time_start": 0, "time_end": 45, "description": "Zn loses electrons."},
                {"scene": "Reduction (Cathode)", "time_start": 45, "time_end": 110, "description": "Cu²⁺ gains electrons."}
            ]
        },
        "objects": [
            {"id": "beaker_left", "type": "rect", "x": 200, "y": 400, "width": 100, "height": 150}
        ],
        "animations": [],
        "stages": [
            {"title": "Redox", "start": 0, "end": 110}
        ],
        "narration": "Daniel cell converts chemical energy to electricity through redox."
    },
    {
        "analysis": {
            "title": "Epsilon-Delta Definition",
            "category": "mathematics (calculus)",
            "description": "Formal definition of limits using ε and δ neighborhoods.",
            "formula": "∀ε>0, ∃δ>0: |x-c|<δ ⇒ |f(x)-L|<ε",
            "duration": 90,
            "elements": ["function_curve", "epsilon_band", "delta_band"],
            "process_flow": [
                {"scene": "Epsilon Challenge", "time_start": 0, "time_end": 40, "description": "Set error margin ε."},
                {"scene": "Delta Response", "time_start": 40, "time_end": 90, "description": "Find corresponding δ."}
            ]
        },
        "objects": [
            {"id": "curve", "type": "path", "stroke": "#3b82f6"}
        ],
        "animations": [],
        "stages": [
            {"title": "ε-δ Definition", "start": 0, "end": 90}
        ],
        "narration": "Epsilon-delta definition formalizes the concept of limits."
    },
    {
        "analysis": {
            "title": "Derivative: The Tangent Problem",
            "category": "mathematics (calculus)",
            "description": "Derivative as limit of secant slope as h→0.",
            "formula": "f'(x) = lim(h→0) [f(x+h)-f(x)]/h",
            "duration": 80,
            "elements": ["curve", "secant_line", "tangent_line"],
            "process_flow": [
                {"scene": "Secant Approach", "time_start": 0, "time_end": 60, "description": "Second point approaches first."},
                {"scene": "Tangent Limit", "time_start": 60, "time_end": 80, "description": "Secant becomes tangent."}
            ]
        },
        "objects": [
            {"id": "curve", "type": "path", "stroke": "#ffffff"}
        ],
        "animations": [],
        "stages": [
            {"title": "Derivative", "start": 0, "end": 80}
        ],
        "narration": "The derivative is the instantaneous rate of change."
    },
    {
        "analysis": {
            "title": "Riemann Integration",
            "category": "mathematics (calculus)",
            "description": "Area under curve approximated by rectangles as N→∞.",
            "formula": "∫f(x)dx = lim(N→∞) Σf(xi)Δx",
            "duration": 100,
            "elements": ["curve", "rectangles"],
            "process_flow": [
                {"scene": "Coarse Approximation", "time_start": 0, "time_end": 50, "description": "Few rectangles."},
                {"scene": "Refinement", "time_start": 50, "time_end": 100, "description": "More rectangles converge to exact area."}
            ]
        },
        "objects": [
            {"id": "curve", "type": "path"}
        ],
        "animations": [],
        "stages": [
            {"title": "Integration", "start": 0, "end": 100}
        ],
        "narration": "Integration finds exact area as rectangle count approaches infinity."
    },
    {
        "analysis": {
            "title": "Roots of Unity",
            "category": "mathematics (algebra)",
            "description": "Solutions to z^n=1 form regular polygon on unit circle.",
            "formula": "z^n = 1, z_k = e^(2πik/n)",
            "duration": 90,
            "elements": ["unit_circle", "roots"],
            "process_flow": [
                {"scene": "Cube Roots", "time_start": 0, "time_end": 40, "description": "Three roots 120° apart."},
                {"scene": "nth Roots", "time_start": 40, "time_end": 90, "description": "General n-gon pattern."}
            ]
        },
        "objects": [
            {"id": "circle", "type": "circle", "radius": 150}
        ],
        "animations": [],
        "stages": [
            {"title": "Roots of Unity", "start": 0, "end": 90}
        ],
        "narration": "Roots of unity form symmetric patterns on the complex plane."
    },
    {
        "analysis": {
            "title": "The Cross Product",
            "category": "mathematics (vectors)",
            "description": "Cross product produces vector perpendicular to both inputs.",
            "formula": "a × b = |a||b|sin(θ)n̂",
            "duration": 80,
            "elements": ["vector_a", "vector_b", "result_vector"],
            "process_flow": [
                {"scene": "Input Vectors", "time_start": 0, "time_end": 40, "description": "Two vectors in 3D."},
                {"scene": "Perpendicular Result", "time_start": 40, "time_end": 80, "description": "Result orthogonal to both."}
            ]
        },
        "objects": [
            {"id": "vec_a", "type": "arrow", "color": "#ef4444"}
        ],
        "animations": [],
        "stages": [
            {"title": "Cross Product", "start": 0, "end": 80}
        ],
        "narration": "Cross product finds perpendicular direction with magnitude equal to parallelogram area."
    },
    {
        "analysis": {
            "title": "Conic Sections: Locus of a Point",
            "category": "mathematics (geometry)",
            "description": "Point moves such that ratio of distances to focus and directrix is constant.",
            "formula": "PF/PM = e (eccentricity)",
            "duration": 100,
            "elements": ["focus", "directrix", "moving_point"],
            "process_flow": [
                {"scene": "Parabola (e=1)", "time_start": 0, "time_end": 35, "description": "Equal distances."},
                {"scene": "Ellipse (e<1)", "time_start": 35, "time_end": 70, "description": "Closed curve."},
                {"scene": "Hyperbola (e>1)", "time_start": 70, "time_end": 100, "description": "Open branches."}
            ]
        },
        "objects": [
            {"id": "focus", "type": "circle", "radius": 5}
        ],
        "animations": [],
        "stages": [
            {"title": "Conics", "start": 0, "end": 100}
        ],
        "narration": "Eccentricity determines the type of conic section."
    },
    {
        "analysis": {
            "title": "Bayes' Theorem Visualization",
            "category": "mathematics (probability)",
            "description": "Updating probabilities given new evidence.",
            "formula": "P(A|B) = P(B|A)P(A) / P(B)",
            "duration": 80,
            "elements": ["sample_space", "region_A", "region_B"],
            "process_flow": [
                {"scene": "Prior", "time_start": 0, "time_end": 40, "description": "Initial probability P(A)."},
                {"scene": "Posterior", "time_start": 40, "time_end": 80, "description": "Updated probability given B."}
            ]
        },
        "objects": [
            {"id": "space", "type": "rect"}
        ],
        "animations": [],
        "stages": [
            {"title": "Bayes", "start": 0, "end": 80}
        ],
        "narration": "Bayes' theorem updates beliefs based on evidence."
    },
    {
        "analysis": {
            "title": "Taylor Series Approximation",
            "category": "mathematics (calculus)",
            "description": "Approximating functions using polynomial terms.",
            "formula": "f(x) = Σ[f^(n)(a)/n!](x-a)^n",
            "duration": 100,
            "elements": ["target_function", "approximation"],
            "process_flow": [
                {"scene": "Linear", "time_start": 0, "time_end": 30, "description": "First order approximation."},
                {"scene": "Higher Order", "time_start": 30, "time_end": 100, "description": "Adding more terms improves fit."}
            ]
        },
        "objects": [
            {"id": "target", "type": "path"}
        ],
        "animations": [],
        "stages": [
            {"title": "Taylor Series", "start": 0, "end": 100}
        ],
        "narration": "Taylor series builds functions from derivatives at a point."
    },
    {
        "analysis": {
            "title": "Matrix Transformation",
            "category": "mathematics (algebra)",
            "description": "Matrices transform basis vectors to reshape space.",
            "formula": "T(v) = Av",
            "duration": 80,
            "elements": ["grid", "basis_vectors"],
            "process_flow": [
                {"scene": "Identity", "time_start": 0, "time_end": 20, "description": "Standard grid."},
                {"scene": "Transformation", "time_start": 20, "time_end": 80, "description": "Grid deforms."}
            ]
        },
        "objects": [
            {"id": "grid", "type": "grid"}
        ],
        "animations": [],
        "stages": [
            {"title": "Matrix Transform", "start": 0, "end": 80}
        ],
        "narration": "Matrices represent linear transformations of space."
    },
    {
        "analysis": {
            "title": "Slope Fields & Solutions",
            "category": "mathematics (calculus)",
            "description": "Visualizing differential equations through slope fields.",
            "formula": "dy/dx = f(x,y)",
            "duration": 90,
            "elements": ["slope_field", "solution_curves"],
            "process_flow": [
                {"scene": "Field", "time_start": 0, "time_end": 30, "description": "Grid of slopes."},
                {"scene": "Solutions", "time_start": 30, "time_end": 90, "description": "Curves follow field."}
            ]
        },
        "objects": [
            {"id": "field", "type": "grid"}
        ],
        "animations": [],
        "stages": [
            {"title": "Slope Fields", "start": 0, "end": 90}
        ],
        "narration": "Slope fields visualize solutions to differential equations."
    }
]

# Add non-duplicates
added = 0
for ex in new_examples:
    title = ex['analysis']['title']
    if title.lower() not in existing_titles:
        dataset['examples'].append(ex)
        existing_titles.add(title.lower())
        added += 1
        print(f"✓ Added: {title}")
    else:
        print(f"✗ Skipped: {title}")

# Update metadata
dataset['dataset_info']['total_examples'] = len(dataset['examples'])
dataset['dataset_info']['date_updated'] = "2026-01-08"

# Save
with open(DATASET_FILE, 'w', encoding='utf-8') as f:
    json.dump(dataset, f, indent=2, ensure_ascii=False)

print(f"\n✅ Success! Added {added} new examples.")
print(f"📊 Total dataset size: {len(dataset['examples'])} examples")
