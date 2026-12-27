/* ==========================================================================
   נתיבי כנף — Minimalist Editorial Bird Illustration Engine (38 Species)
   Modern abstracted Charley-Harper / Scandinavian-print style vector birds.
   Transparent background — adapts crisply to both Light Mode & Dark Mode.
   ========================================================================== */

(function () {
  // 14 refined anatomical minimalist silhouettes parameterized per species
  function renderTemplate(cfg) {
    const {
      type,
      body = '#6B705C',
      belly = '#EDE7DA',
      wing = '#3F4739',
      wingAccent = null,
      head = body,
      throat = null,
      beak = '#3A322B',
      legs = '#5A4A3E',
      eye = '#161A17',
      eyeRing = null,
      tail = wing,
      crest = null,
      vent = null
    } = cfg;

    let art = '';

    switch (type) {
      /* --- 1. Iconic Crested Hoopoe --- */
      case 'hoopoe':
        art = `
          <line x1="36" y1="158" x2="188" y2="146" stroke="currentColor" stroke-opacity="0.22" stroke-width="2" stroke-linecap="round"/>
          <!-- Legs -->
          <path d="M98 130 L94 152 M112 130 L114 150" stroke="${legs}" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Tail barred -->
          <path d="M74 116 L24 142 L34 150 L82 126 Z" fill="#1E1E1D"/>
          <path d="M44 132 L54 139" stroke="#F7F4EE" stroke-width="5"/>
          <!-- Body -->
          <path d="M68 112 C74 82, 108 66, 134 74 C146 80, 148 102, 134 120 C118 134, 84 134, 68 112 Z" fill="${body}"/>
          <!-- Fanned black-tipped crest -->
          <path d="M126 70 L102 36 L116 42 L118 28 L130 40 L138 30 L144 46 L152 44 L142 68 Z" fill="${crest || '#D97B3F'}"/>
          <path d="M102 36 L108 44 M118 28 L121 38 M138 30 L138 40 M152 44 L147 52" stroke="#1E1E1D" stroke-width="4.5" stroke-linecap="round"/>
          <!-- Head & long curved beak -->
          <circle cx="140" cy="76" r="14" fill="${head}"/>
          <path d="M152 72 Q178 74 196 86 Q176 80 151 80 Z" fill="${beak}"/>
          <!-- Bold black & white barred wing -->
          <path d="M64 112 C82 90, 114 88, 128 104 C112 120, 82 126, 64 112 Z" fill="#1E1E1D"/>
          <path d="M78 102 L114 102 M74 111 L108 111" stroke="#F7F4EE" stroke-width="3.6" stroke-linecap="round"/>
          <circle cx="144" cy="73" r="2.4" fill="${eye}"/>
        `;
        break;

      /* --- 2. Tall Wader (Stork, Crane, Heron, Egret) --- */
      case 'wader':
        art = `
          <line x1="42" y1="166" x2="178" y2="166" stroke="currentColor" stroke-opacity="0.18" stroke-width="2" stroke-linecap="round"/>
          <!-- Long legs -->
          <path d="M102 114 L98 166 M114 114 L122 142 L112 165" fill="none" stroke="${legs}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- Elegant neck & head -->
          <path d="M126 88 C134 72, 134 52, 142 40 C148 32, 158 34, 158 43 C152 52, 146 72, 138 98 Z" fill="${head}"/>
          ${crest ? `<path d="M140 36 L118 30 L136 42 Z" fill="${crest}"/>` : ''}
          ${throat ? `<path d="M138 40 C142 50, 140 62, 134 72 L128 70 C134 58, 134 46, 138 40 Z" fill="${throat}"/>` : ''}
          <!-- Long pointed bill -->
          <path d="M156 38 L194 44 L156 47 Z" fill="${beak}"/>
          <!-- Body -->
          <path d="M56 102 C68 80, 108 74, 136 88 C144 96, 138 116, 114 120 C88 124, 64 114, 56 102 Z" fill="${body}"/>
          <!-- Wing block -->
          <path d="M52 104 C72 86, 106 86, 126 98 C108 112, 74 116, 52 104 Z" fill="${wing}"/>
          ${wingAccent ? `<path d="M44 106 L74 100 L66 112 Z" fill="${wingAccent}"/>` : ''}
          <circle cx="150" cy="40" r="2.2" fill="${eye}"/>
        `;
        break;

      /* --- 3. Iconic S-Neck Flamingo --- */
      case 'flamingo':
        art = `
          <line x1="48" y1="168" x2="176" y2="168" stroke="currentColor" stroke-opacity="0.18" stroke-width="2" stroke-linecap="round"/>
          <path d="M104 114 L106 168 M96 114 L100 144 L118 154" fill="none" stroke="${legs}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- S-curve neck -->
          <path d="M126 94 C146 84, 152 60, 142 42 C136 30, 144 22, 154 24 C162 26, 162 36, 154 38 C148 40, 152 54, 154 66 C156 84, 144 104, 128 108 Z" fill="${head}"/>
          <!-- Bent bill -->
          <path d="M158 28 C168 30, 174 38, 172 48 L164 40 L156 36 Z" fill="${beak}"/>
          <!-- Body & Coral wing -->
          <path d="M60 100 C74 82, 112 80, 134 94 C136 108, 118 120, 92 118 C72 116, 62 110, 60 100 Z" fill="${body}"/>
          <path d="M66 98 C84 86, 112 88, 126 98 C110 110, 82 112, 66 98 Z" fill="${wing}"/>
          <circle cx="152" cy="29" r="2" fill="${eye}"/>
        `;
        break;

      /* --- 4. Pelican --- */
      case 'pelican':
        art = `
          <line x1="40" y1="164" x2="180" y2="164" stroke="currentColor" stroke-opacity="0.18" stroke-width="2" stroke-linecap="round"/>
          <path d="M96 132 L92 162 M112 132 L116 162 M84 162 L100 162 M108 162 L124 162" stroke="${legs}" stroke-width="3" stroke-linecap="round"/>
          <!-- Body -->
          <path d="M46 110 C60 80, 108 78, 132 100 C138 120, 120 138, 92 136 C64 134, 48 124, 46 110 Z" fill="${body}"/>
          <!-- Wing with dark tip -->
          <path d="M46 112 C68 92, 106 90, 124 104 C106 122, 68 126, 46 112 Z" fill="${belly}"/>
          <path d="M42 116 L76 112 L56 126 Z" fill="${wing}"/>
          <!-- Neck & head -->
          <path d="M122 96 C132 76, 130 56, 124 44 C122 34, 136 30, 144 38 C148 52, 146 78, 134 104 Z" fill="${head}"/>
          <!-- Huge pouch bill -->
          <path d="M142 36 L194 60 L142 48 Z" fill="#C9A26B"/>
          <path d="M142 46 L192 60 C176 76, 150 74, 138 58 Z" fill="${beak}"/>
          <circle cx="137" cy="40" r="2.2" fill="${eye}"/>
        `;
        break;

      /* --- 5. Soaring Raptor / Vulture / Eagle / Buzzard --- */
      case 'soaring':
        art = `
          <!-- Far wing -->
          <path d="M114 82 C132 54, 166 36, 198 34 C190 52, 174 68, 144 88 Z" fill="${wing}"/>
          <!-- Fanned tail -->
          <path d="M84 102 L40 124 L56 138 L94 112 Z" fill="${tail}"/>
          ${wingAccent ? `<path d="M48 128 L60 134" stroke="${wingAccent}" stroke-width="3.5" stroke-linecap="round"/>` : ''}
          <!-- Torso -->
          <path d="M80 96 C96 76, 132 74, 152 84 C144 102, 114 114, 80 106 Z" fill="${body}"/>
          ${throat ? `<path d="M132 76 C142 74, 148 80, 144 90 C136 92, 128 84, 132 76 Z" fill="${throat}"/>` : ''}
          <!-- Hooked raptor head & beak -->
          <path d="M146 80 C158 76, 168 82, 168 92 C160 94, 150 92, 144 88 Z" fill="${head}"/>
          <path d="M166 84 C174 86, 176 92, 172 97 L164 91 Z" fill="${beak}"/>
          <!-- Near broad soaring wing with slotted feather fingers -->
          <path d="M116 90 C94 62, 54 44, 18 46 C26 62, 42 78, 72 94 C86 102, 104 102, 116 90 Z" fill="${wing}"/>
          <!-- Slotted primary tips -->
          <path d="M18 46 L10 50 M22 54 L14 59 M28 62 L21 67" stroke="${wing}" stroke-width="2.6" stroke-linecap="round"/>
          ${belly !== body ? `<path d="M88 88 C68 72, 48 64, 34 62 C50 76, 72 88, 96 96 Z" fill="${belly}" opacity="0.65"/>` : ''}
          <circle cx="158" cy="84" r="2.2" fill="${eye}"/>
        `;
        break;

      /* --- 6. Perched Falcon / Kestrel --- */
      case 'falcon':
        art = `
          <path d="M62 162 Q112 152 164 162" fill="none" stroke="currentColor" stroke-opacity="0.24" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M104 134 L100 156 M116 134 L120 156" stroke="${legs}" stroke-width="2.8" stroke-linecap="round"/>
          <!-- Long sleek tail -->
          <path d="M86 116 L54 168 L68 170 L98 122 Z" fill="${tail}"/>
          <path d="M56 162 L70 164" stroke="#181A18" stroke-width="4"/>
          <!-- Upright breast -->
          <path d="M84 114 C88 76, 110 52, 134 56 C148 60, 152 88, 138 118 C126 138, 96 138, 84 114 Z" fill="${belly}"/>
          <!-- Rufous/patterned back & wing -->
          <path d="M80 112 C84 74, 106 54, 126 60 C122 86, 110 114, 80 124 Z" fill="${wing}"/>
          ${wingAccent ? `<path d="M82 118 L72 136 L94 122 Z" fill="${wingAccent}"/>` : ''}
          <!-- Head + dark malar stripe -->
          <circle cx="132" cy="54" r="15" fill="${head}"/>
          <path d="M138 58 L135 67" stroke="#1E1E1D" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M145 50 C154 52, 156 58, 152 63 L144 58 Z" fill="${beak}"/>
          <circle cx="138" cy="52" r="2.6" fill="${eye}"/>
        `;
        break;

      /* --- 7. Owl (Barn Owl / Eagle-Owl) --- */
      case 'owl':
        art = `
          <line x1="48" y1="162" x2="172" y2="162" stroke="currentColor" stroke-opacity="0.22" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M96 150 L94 162 M124 150 L126 162" stroke="${legs}" stroke-width="3.2" stroke-linecap="round"/>
          <!-- Rounded majestic upright owl silhouette -->
          <path d="M74 102 C74 58, 92 38, 110 38 C128 38, 146 58, 146 102 C146 138, 132 154, 110 154 C88 154, 74 138, 74 102 Z" fill="${body}"/>
          <!-- Ear tufts if Eagle-Owl -->
          ${crest ? `<path d="M88 46 L74 26 L98 40 Z M132 46 L146 26 L122 40 Z" fill="${crest}"/>` : ''}
          <!-- Belly / chest -->
          <ellipse cx="110" cy="116" rx="24" ry="32" fill="${belly}"/>
          <!-- Folded wings -->
          <path d="M74 96 C70 116, 76 140, 88 148 C84 128, 86 106, 88 92 Z" fill="${wing}"/>
          <path d="M146 96 C150 116, 144 140, 132 148 C136 128, 134 106, 132 92 Z" fill="${wing}"/>
          <!-- Iconic facial disc (heart-shaped for Barn Owl) -->
          <path d="M110 82 C94 82, 84 70, 86 58 C88 48, 102 48, 110 56 C118 48, 132 48, 134 58 C136 70, 126 82, 110 82 Z" fill="${head}" stroke="${wingAccent || '#B68952'}" stroke-width="2"/>
          <!-- Eyes -->
          <circle cx="99" cy="63" r="5" fill="${eyeRing || '#181818'}"/>
          <circle cx="121" cy="63" r="5" fill="${eyeRing || '#181818'}"/>
          <circle cx="99" cy="63" r="2.4" fill="${eye}"/>
          <circle cx="121" cy="63" r="2.4" fill="${eye}"/>
          <!-- Small hooked beak -->
          <path d="M107 69 L113 69 L110 78 Z" fill="${beak}"/>
        `;
        break;

      /* --- 8. Kingfisher (White-throated / Pied) --- */
      case 'kingfisher':
        art = `
          <line x1="40" y1="156" x2="180" y2="148" stroke="currentColor" stroke-opacity="0.22" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M102 134 L100 152 M112 134 L112 151" stroke="${legs}" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Short stubby tail -->
          <path d="M74 118 L44 134 L50 140 L82 126 Z" fill="${tail}"/>
          <!-- Compact body -->
          <path d="M72 110 C78 78, 110 66, 132 76 C144 88, 142 118, 122 132 C100 140, 76 130, 72 110 Z" fill="${body}"/>
          <!-- Crisp breast / throat patch -->
          ${throat ? `<path d="M116 82 C132 84, 140 98, 134 114 C122 116, 110 104, 116 82 Z" fill="${throat}"/>` : ''}
          <!-- Vivid wing -->
          <path d="M68 112 C80 86, 112 82, 124 98 C110 116, 86 124, 68 112 Z" fill="${wing}"/>
          ${wingAccent ? `<path d="M78 104 L112 98 M82 112 L106 108" stroke="${wingAccent}" stroke-width="3" stroke-linecap="round"/>` : ''}
          <!-- Big head & dagger beak -->
          <circle cx="132" cy="70" r="16" fill="${head}"/>
          <path d="M145 64 L196 71 L145 77 Z" fill="${beak}"/>
          <circle cx="138" cy="67" r="2.5" fill="${eye}"/>
        `;
        break;

      /* --- 9. Sunbird (Tiny jewel with curved beak) --- */
      case 'sunbird':
        art = `
          <path d="M46 154 Q112 138 176 124" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="2" stroke-linecap="round"/>
          <circle cx="176" cy="124" r="5" fill="#D97254" opacity="0.85"/>
          <path d="M102 124 L98 142 M112 124 L114 140" stroke="${legs}" stroke-width="2" stroke-linecap="round"/>
          <path d="M78 112 L42 130 L48 136 L86 118 Z" fill="${tail}"/>
          <path d="M76 108 C84 82, 112 72, 132 82 C142 94, 136 118, 116 126 C96 130, 80 122, 76 108 Z" fill="${body}"/>
          <path d="M78 106 C92 90, 114 90, 124 102 C110 116, 88 118, 78 106 Z" fill="${wing}"/>
          ${wingAccent ? `<circle cx="122" cy="100" r="5" fill="${wingAccent}"/>` : ''}
          <circle cx="132" cy="78" r="13" fill="${head}"/>
          <!-- Slender decurved nectar beak -->
          <path d="M143 76 Q164 76 174 90 Q160 82 142 82 Z" fill="${beak}"/>
          <circle cx="136" cy="75" r="2.1" fill="${eye}"/>
        `;
        break;

      /* --- 10. Bee-eater (Sleek rainbow with tail streamers) --- */
      case 'bee-eater':
        art = `
          <line x1="42" y1="154" x2="180" y2="146" stroke="currentColor" stroke-opacity="0.22" stroke-width="2" stroke-linecap="round"/>
          <path d="M104 128 L102 150 M114 128 L114 149" stroke="${legs}" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Tail + elongated central streamer -->
          <path d="M78 116 L24 152 L34 156 L88 122 Z" fill="${tail}"/>
          <line x1="36" y1="146" x2="14" y2="162" stroke="${tail}" stroke-width="2" stroke-linecap="round"/>
          <!-- Body -->
          <path d="M74 112 C84 80, 116 68, 138 78 C148 92, 140 120, 118 130 C96 134, 78 126, 74 112 Z" fill="${belly}"/>
          <!-- Crown & mantle -->
          <path d="M84 96 C96 72, 124 64, 142 74 C132 82, 114 94, 84 102 Z" fill="${body}"/>
          <!-- Throat -->
          <path d="M130 78 C144 80, 148 92, 138 102 C128 100, 124 88, 130 78 Z" fill="${throat || '#F2C14E'}"/>
          <!-- Wing -->
          <path d="M68 116 C86 92, 116 86, 130 98 C114 114, 88 122, 68 116 Z" fill="${wing}"/>
          <!-- Black eye stripe & curved beak -->
          <path d="M126 73 L148 75" stroke="#181A18" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M146 72 Q172 74 188 84 Q170 79 145 78 Z" fill="${beak}"/>
          <circle cx="139" cy="73" r="2.2" fill="#D93B2B"/>
        `;
        break;

      /* --- 11. Aerial Crescent Flyer (Swift / Swallow) --- */
      case 'aerial':
        art = `
          <!-- Subtle wind arc -->
          <path d="M26 140 Q104 126 184 134" fill="none" stroke="currentColor" stroke-opacity="0.14" stroke-width="1.5" stroke-dasharray="4 5"/>
          <!-- Upper swept crescent wing -->
          <path d="M114 92 C102 60, 72 30, 32 22 C54 48, 76 74, 96 102 Z" fill="${wing}"/>
          <!-- Forked tail -->
          <path d="M88 104 L34 128 L52 124 L44 142 L98 112 Z" fill="${tail}"/>
          <!-- Aerodynamic cigar body -->
          <path d="M86 104 C112 88, 146 80, 174 84 C178 92, 162 106, 132 112 C110 116, 94 114, 86 104 Z" fill="${body}"/>
          ${throat ? `<path d="M144 92 C158 90, 170 86, 173 88 C166 98, 152 104, 140 104 Z" fill="${throat}"/>` : ''}
          <!-- Lower swept wing -->
          <path d="M126 98 C134 126, 154 152, 182 168 C166 142, 152 118, 142 94 Z" fill="${wing}"/>
          <circle cx="163" cy="87" r="2.1" fill="${eye}"/>
        `;
        break;

      /* --- 12. Cormorant / Water Diver --- */
      case 'cormorant':
        art = `
          <line x1="40" y1="164" x2="180" y2="164" stroke="currentColor" stroke-opacity="0.2" stroke-width="2" stroke-linecap="round"/>
          <path d="M96 140 L94 162 M112 140 L116 162" stroke="${legs}" stroke-width="3.2" stroke-linecap="round"/>
          <!-- Upright dark diver silhouette -->
          <path d="M74 122 C76 86, 102 68, 122 80 C134 94, 132 134, 110 144 C88 148, 74 138, 74 122 Z" fill="${body}"/>
          <path d="M76 132 L54 158 L70 156 L86 138 Z" fill="${tail}"/>
          <!-- S-neck & hooked bill -->
          <path d="M112 84 C118 62, 118 42, 130 38 C142 36, 146 46, 138 54 C132 62, 130 78, 124 92 Z" fill="${head}"/>
          ${throat ? `<path d="M134 46 C142 46, 146 52, 138 56 Z" fill="${throat}"/>` : ''}
          <path d="M140 42 L174 44 C174 48, 170 50, 166 49 L140 49 Z" fill="${beak}"/>
          <path d="M76 116 C88 94, 110 92, 120 108 C110 126, 88 132, 76 116 Z" fill="${wing}"/>
          <circle cx="136" cy="43" r="2.3" fill="${eye}"/>
        `;
        break;

      /* --- 13. Ground Plover / Lapwing (Spur-winged Lapwing) --- */
      case 'plover':
        art = `
          <line x1="38" y1="162" x2="182" y2="162" stroke="currentColor" stroke-opacity="0.2" stroke-width="2" stroke-linecap="round"/>
          <path d="M98 122 L94 162 M114 122 L118 162" stroke="${legs}" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M62 104 C74 80, 112 72, 138 84 C146 98, 138 122, 112 126 C84 128, 66 118, 62 104 Z" fill="${belly}"/>
          <path d="M56 106 C76 82, 112 80, 130 96 C112 114, 78 118, 56 106 Z" fill="${wing}"/>
          <!-- Bold black crown & chest bib -->
          <path d="M122 86 C134 86, 144 98, 136 118 C124 124, 114 114, 122 86 Z" fill="${body}"/>
          <circle cx="138" cy="68" r="14" fill="#FBF8F1"/>
          <path d="M126 62 C132 52, 146 52, 152 62 Z" fill="${head}"/>
          <path d="M150 66 L172 69 L150 72 Z" fill="${beak}"/>
          <circle cx="143" cy="64" r="2.4" fill="${eye}"/>
        `;
        break;

      /* --- 14. Default Modern Minimalist Songbird / Percher (Robin, Goldfinch, Wagtail, Bulbul, Great Tit, Blackbird, Blackcap, Tristram's, Wheatear, Babbler) --- */
      default:
        art = `
          <line x1="40" y1="156" x2="182" y2="146" stroke="currentColor" stroke-opacity="0.22" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M104 128 L98 152 M116 128 L118 150" stroke="${legs}" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Tail -->
          <path d="M78 112 L28 134 L36 144 L86 122 Z" fill="${tail}"/>
          <!-- Plump Minimalist Body -->
          <path d="M72 108 C78 74, 110 56, 136 64 C152 72, 152 106, 134 124 C114 138, 82 134, 72 108 Z" fill="${belly}"/>
          <!-- Upper back mantle -->
          <path d="M72 108 C78 74, 108 56, 134 62 C126 76, 108 98, 72 110 Z" fill="${body}"/>
          <!-- Signature Throat / Breast Patch -->
          ${throat ? `<path d="M122 68 C140 66, 150 80, 146 102 C138 118, 120 120, 118 102 C116 88, 118 76, 122 68 Z" fill="${throat}"/>` : ''}
          <!-- Yellow vent for Bulbul -->
          ${vent ? `<ellipse cx="86" cy="126" rx="10" ry="6" fill="${vent}"/>` : ''}
          <!-- Head / Cap -->
          <circle cx="136" cy="68" r="15" fill="${head}"/>
          ${crest ? `<path d="M124 62 C130 50, 144 50, 150 60 Z" fill="${crest}"/>` : ''}
          ${eyeRing ? `<circle cx="136" cy="70" r="9" fill="${eyeRing}"/>` : ''}
          <!-- Crisp Folded Wing -->
          <path d="M68 112 C82 88, 112 84, 126 98 C112 116, 84 124, 68 112 Z" fill="${wing}"/>
          ${wingAccent ? `<path d="M84 106 Q102 98 118 100" fill="none" stroke="${wingAccent}" stroke-width="5" stroke-linecap="round"/>` : ''}
          <!-- Beak -->
          <path d="M149 65 L168 69 L149 74 Z" fill="${beak}"/>
          <!-- Eye -->
          <circle cx="141" cy="66" r="2.6" fill="${eye}"/>
        `;
        break;
    }

    return `<svg class="minimal-bird-svg" viewBox="0 0 216 184" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${art}</svg>`;
  }

  // Exact minimalist palette & silhouette mapping for ALL 38 Israeli birds
  const SPECIES_ART = {
    // --- RAPTORS (9) ---
    'griffon-vulture': { type: 'soaring', body: '#C6A378', belly: '#DFC7A0', wing: '#5B4535', head: '#E6DDD0', throat: '#F6F1E7', tail: '#3F3025', beak: '#8B7B68' },
    'honey-buzzard': { type: 'soaring', body: '#8C7055', belly: '#E5D4B3', wing: '#5F4C3A', wingAccent: '#2C231B', head: '#7D8287', tail: '#5A4A3A', beak: '#2F2924' },
    'lesser-spotted-eagle': { type: 'soaring', body: '#694F3A', belly: '#84654B', wing: '#3E2D20', wingAccent: '#C9B393', head: '#755840', tail: '#38291D', beak: '#C99B3B' },
    'steppe-eagle': { type: 'soaring', body: '#523B2A', belly: '#6E5039', wing: '#35251A', wingAccent: '#D8BD8F', head: '#5B422E', tail: '#2E2017', beak: '#D4A53B' },
    'golden-eagle': { type: 'soaring', body: '#4A3626', belly: '#5C432F', wing: '#36261A', head: '#C99B42', tail: '#3E2D20', beak: '#463E36' },
    'steppe-buzzard': { type: 'soaring', body: '#9B5634', belly: '#D8A878', wing: '#6C3D25', wingAccent: '#2C1F17', head: '#8A4E30', tail: '#A85C37', beak: '#362F2A' },
    'snake-eagle': { type: 'soaring', body: '#7C6C5A', belly: '#EFE9DD', wing: '#64584A', head: '#7B6956', throat: '#705F4D', tail: '#6B5E4E', beak: '#3D3731', eye: '#E3B834' },
    'lesser-kestrel': { type: 'falcon', body: '#B85A34', belly: '#ECD2B2', wing: '#B5532E', wingAccent: '#262523', head: '#6E8599', tail: '#6E8599', beak: '#474B4E', legs: '#D89E36' },
    'common-kestrel': { type: 'falcon', body: '#A9613B', belly: '#E8D5B8', wing: '#9F5C38', wingAccent: '#2B2521', head: '#7D8992', tail: '#7F8A93', beak: '#45484B', legs: '#D69A32' },

    // --- LARGE SOARERS & OWLS (6) ---
    'white-stork': { type: 'wader', body: '#F7F4EC', wing: '#F7F4EC', wingAccent: '#1E201F', head: '#F7F4EC', beak: '#CC4E35', legs: '#CC4E35' },
    'black-stork': { type: 'wader', body: '#232825', wing: '#1A201D', wingAccent: '#3C5447', head: '#232825', throat: '#2E3B33', beak: '#C9442D', legs: '#C9442D' },
    'common-crane': { type: 'wader', body: '#8D999F', wing: '#6D7A80', wingAccent: '#292E31', head: '#292E31', throat: '#F2EEE6', crest: '#C94234', beak: '#9E937B', legs: '#3B3F42' },
    'white-pelican': { type: 'pelican', body: '#F7EFE8', belly: '#F4E5DF', wing: '#222423', head: '#F7EFE8', beak: '#E0AF4B', legs: '#D49A93' },
    'barn-owl': { type: 'owl', body: '#C99B62', belly: '#F7F2E7', wing: '#B8884E', wingAccent: '#A6753E', head: '#FBF8F2', eyeRing: '#1E1A18', eye: '#1E1A18', beak: '#D9C4A4', legs: '#B49A7A' },
    'eagle-owl': { type: 'owl', body: '#8B6542', belly: '#C8A372', wing: '#5B412A', wingAccent: '#3D2B1B', head: '#96714B', crest: '#3A281A', eyeRing: '#E38B2C', eye: '#161412', beak: '#2F2925', legs: '#7D6044' },

    // --- WATERBIRDS & WADERS (7) ---
    'flamingo': { type: 'flamingo', body: '#F5CBC3', wing: '#E07F78', head: '#F4C6BD', beak: '#2B2422', legs: '#DC8E86' },
    'kingfisher': { type: 'kingfisher', body: '#8D492A', wing: '#2A89A2', head: '#8A4426', throat: '#FBF8F1', tail: '#24778F', beak: '#C94732', legs: '#B8543B' },
    'pied-kingfisher': { type: 'kingfisher', body: '#FBF8F1', wing: '#1E2122', wingAccent: '#FBF8F1', head: '#1E2122', throat: '#FBF8F1', tail: '#232627', beak: '#232627', legs: '#2C2F30' },
    'grey-heron': { type: 'wader', body: '#9BA5AB', wing: '#707D85', wingAccent: '#3C464D', head: '#ECEAE4', crest: '#272C30', throat: '#5D6870', beak: '#D49B42', legs: '#7B745F' },
    'little-egret': { type: 'wader', body: '#F9F7F2', wing: '#F2EFE8', head: '#F9F7F2', crest: '#F9F7F2', beak: '#232729', legs: '#262A2C' },
    'spur-winged-lapwing': { type: 'plover', body: '#1F2224', belly: '#F7F4EE', wing: '#9F8366', head: '#1F2224', beak: '#222526', legs: '#26292B' },
    'great-cormorant': { type: 'cormorant', body: '#232928', wing: '#313B38', head: '#232928', throat: '#E4B74D', tail: '#1B201F', beak: '#8A8476', legs: '#232626' },

    // --- SONGBIRDS & VIVID FLYERS (12) ---
    'hoopoe': { type: 'hoopoe', body: '#D48A55', head: '#D68952', crest: '#D87D42', beak: '#3A322C', legs: '#6E5A4C' },
    'palestine-sunbird': { type: 'sunbird', body: '#1E3C5C', wing: '#16283B', wingAccent: '#E89B32', head: '#1E5452', tail: '#142230', beak: '#1D1E20', legs: '#2B2B2C' },
    'bee-eater': { type: 'bee-eater', body: '#B5572C', belly: '#3B96A3', wing: '#5B8E7D', throat: '#F0C043', tail: '#488A7C', beak: '#232526', legs: '#5C4A3E' },
    'robin': { type: 'songbird', body: '#7C6E52', belly: '#EBE3D3', wing: '#655941', head: '#7C6E52', throat: '#D96432', tail: '#655941', beak: '#3B322B' },
    'goldfinch': { type: 'songbird', body: '#A8825A', belly: '#F7F2E7', wing: '#21201E', wingAccent: '#F2C93B', head: '#F7F2E7', crest: '#21201E', throat: '#CE3429', tail: '#21201E', beak: '#E4CEB4' },
    'white-wagtail': { type: 'songbird', body: '#8D959B', belly: '#F7F5F0', wing: '#34383B', wingAccent: '#EAE7E0', head: '#F7F5F0', crest: '#1F2224', throat: '#1F2224', tail: '#1F2224', beak: '#26292B' },
    'bulbul': { type: 'songbird', body: '#7E7265', belly: '#D6CDC0', wing: '#63594E', head: '#232120', eyeRing: '#F7F4EC', vent: '#F0C83B', tail: '#332F2B', beak: '#252321' },
    'great-tit': { type: 'songbird', body: '#748752', belly: '#EBC74E', wing: '#4E626B', wingAccent: '#EDEAE2', head: '#1F2224', eyeRing: '#F7F4EC', throat: '#1F2224', tail: '#43555E', beak: '#242628' },
    'blackbird': { type: 'songbird', body: '#232426', belly: '#232426', wing: '#18191B', head: '#232426', tail: '#18191B', beak: '#E6A32E', eyeRing: '#E6A32E', legs: '#4A433C' },
    'blackcap': { type: 'songbird', body: '#8B897E', belly: '#DDD8CD', wing: '#737267', head: '#99978C', crest: '#1F2022', tail: '#737267', beak: '#4A4945' },
    'barn-swallow': { type: 'aerial', body: '#233A56', wing: '#1A2D44', tail: '#1A2D44', throat: '#B54528' },
    'common-swift': { type: 'aerial', body: '#463A32', wing: '#322822', tail: '#322822', throat: '#E4DACB' },

    // --- DESERT & CLIFF SPECIALISTS (4) ---
    'tristram-starling': { type: 'songbird', body: '#1E2530', belly: '#1E2530', wing: '#161C24', wingAccent: '#D96B2F', head: '#1E2530', tail: '#161C24', beak: '#2A2D31' },
    'mourning-wheatear': { type: 'songbird', body: '#F7F4EE', belly: '#F7F4EE', wing: '#1E2022', head: '#F7F4EE', throat: '#1E2022', vent: '#D9A76A', tail: '#1E2022', beak: '#232527' },
    'arabian-babbler': { type: 'songbird', body: '#B59B7B', belly: '#DECBB0', wing: '#947B5E', head: '#B59B7B', tail: '#8C7458', beak: '#877054', legs: '#8E7559' },
    'little-green-bee-eater': { type: 'bee-eater', body: '#4D965B', belly: '#68AF73', wing: '#3D804A', throat: '#4FA4AE', tail: '#3B7F48', beak: '#232526', legs: '#5E4E42' }
  };

  window.getBirdArtHTML = function (bird, styleMode) {
    if (styleMode === 'detailed' && bird.image) {
      return `<img class="bird-detailed-img" src="${bird.image}" alt="${bird.nameHe}" loading="lazy" />`;
    }
    const cfg = SPECIES_ART[bird.id] || { type: 'songbird' };
    return renderTemplate(cfg);
  };
})();
