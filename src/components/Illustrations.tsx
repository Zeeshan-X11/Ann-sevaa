import React from 'react';

/**
 * Crisp architectural ink-line + soft pastel watercolor wash illustrations
 * tailored to Bengaluru (Basavanagudi bungalows, temple gopuram, Lalbagh dome,
 * rain trees, delivery scooters, and steel thali carriers).
 */

export const BengaluruSkylineIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 1200 290"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-full h-auto select-none ${className}`}
    aria-hidden="true"
  >
    {/* Distant soft skyline silhouette wash */}
    <path
      d="M40 245 L40 165 L85 165 L85 130 L130 130 L130 175 L185 175 L185 110 L215 90 L245 110 L245 175 L310 175 L310 150 L365 150 L365 245 Z"
      fill="#F1ECE4"
    />
    <path
      d="M780 245 L780 155 L830 155 L830 105 L865 105 L865 140 L925 140 L925 85 L970 85 L970 130 L1035 130 L1035 165 L1140 165 L1140 245 Z"
      fill="#EEF3F0"
    />

    {/* Left Sun & Clouds */}
    <circle cx="195" cy="54" r="22" fill="#FBBF24" opacity="0.88" />
    <path
      d="M172 68 C172 57 182 49 194 51 C199 42 213 40 222 48 C231 48 238 56 238 66 L248 66 L162 66 Z"
      fill="#FFFFFF"
      stroke="#2A2F38"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M180 66 C192 56 218 55 232 66" fill="#DFF3FD" />

    {/* Right Cloud */}
    <path
      d="M960 64 C960 54 969 47 979 49 C985 38 1002 36 1011 46 C1019 45 1026 52 1026 62 L1038 62 L948 62 Z"
      fill="#FFFFFF"
      stroke="#2A2F38"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M1002 62 C1006 53 1020 52 1025 62" fill="#DFF3FD" />

    {/* Soft pastel watercolor blobs behind buildings & trees */}
    <ellipse cx="425" cy="188" rx="46" ry="38" fill="#E3F4EE" />
    <ellipse cx="755" cy="182" rx="52" ry="40" fill="#FCEEE7" />
    <ellipse cx="595" cy="212" rx="95" ry="26" fill="#F3EFE7" />

    {/* Left Cluster: Basavanagudi Heritage Kitchens & Apartments */}
    <g stroke="#2A2F38" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {/* Tall Bakery & Darshini Building */}
      <rect x="64" y="122" width="76" height="123" fill="#FFFFFF" />
      <path d="M60 122 L144 122" strokeWidth="2" />
      <rect x="74" y="134" width="14" height="18" fill="#FAF8F4" />
      <rect x="95" y="134" width="14" height="18" fill="#FAF8F4" />
      <rect x="116" y="134" width="14" height="18" fill="#FAF8F4" />
      <rect x="74" y="164" width="14" height="18" fill="#FAF8F4" />
      <rect x="95" y="164" width="14" height="18" fill="#EA6C53" fillOpacity="0.22" />
      <rect x="116" y="164" width="14" height="18" fill="#FAF8F4" />
      {/* Awning */}
      <path d="M62 198 L142 198 L146 212 L58 212 Z" fill="#EA6C53" />
      <rect x="86" y="212" width="32" height="33" fill="#FAF8F4" />

      {/* Mangalore-Tiled Heritage Kitchen */}
      <rect x="148" y="148" width="96" height="97" fill="#FFFFFF" />
      <path d="M142 148 L196 112 L250 148 Z" fill="#FCF2EC" />
      <path d="M168 122 L224 122" stroke="#EA6C53" strokeWidth="2" />
      <rect x="164" y="164" width="22" height="26" fill="#FAF8F4" />
      <rect x="206" y="164" width="22" height="26" fill="#FAF8F4" />
      <rect x="184" y="206" width="24" height="39" fill="#E6F8F3" />
      {/* Water tank on roof */}
      <rect x="166" y="96" width="16" height="16" fill="#FBBF24" fillOpacity="0.45" />
      <line x1="170" y1="112" x2="170" y2="122" />
      <line x1="178" y1="112" x2="178" y2="122" />

      {/* Community Kitchen Row House */}
      <rect x="252" y="168" width="84" height="77" fill="#FFFFFF" />
      <rect x="248" y="160" width="92" height="8" fill="#FAF8F4" />
      <rect x="266" y="180" width="16" height="20" fill="#FAF8F4" />
      <rect x="298" y="180" width="16" height="20" fill="#FAF8F4" />
      <rect x="278" y="210" width="24" height="35" fill="#FCEEE7" />

      {/* Rain Trees Left */}
      <path d="M365 245 L365 202" strokeWidth="1.6" />
      <circle cx="365" cy="186" r="21" fill="#1BBF96" fillOpacity="0.82" />
      <path d="M405 245 L405 210" strokeWidth="1.6" />
      <path d="M391 215 Q405 162 419 215 Z" fill="#1BBF96" fillOpacity="0.9" />
    </g>

    {/* Center Street: Volunteer Scooter & Rescue Van */}
    <g stroke="#2A2F38" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {/* Ground Horizon */}
      <line x1="30" y1="245" x2="540" y2="245" />
      <line x1="556" y1="245" x2="584" y2="245" />
      <line x1="604" y1="245" x2="1170" y2="245" />

      {/* Volunteer Delivery Scooter */}
      <circle cx="510" cy="237" r="8" fill="#FFFFFF" />
      <circle cx="548" cy="237" r="8" fill="#FFFFFF" />
      <path d="M510 237 L522 218 L538 218 L546 237" fill="#EA6C53" />
      <path d="M538 218 L534 202 L542 200" />
      {/* Steel Tiffin Box on back */}
      <rect x="498" y="206" width="18" height="16" rx="2" fill="#E6F8F3" />
      <line x1="498" y1="214" x2="516" y2="214" />
      {/* Rider */}
      <circle cx="527" cy="197" r="5" fill="#FAF8F4" />
      <path d="M526 203 L535 212 L524 222" />

      {/* Sort Hub Van on Right */}
      <rect x="652" y="206" width="54" height="31" rx="4" fill="#FFFFFF" />
      <path d="M686 206 L702 206 L712 220 L712 237 L686 237 Z" fill="#FCF2EC" />
      <rect x="690" y="211" width="14" height="10" fill="#DFF3FD" />
      <rect x="660" y="214" width="18" height="12" rx="1.5" fill="#1BBF96" fillOpacity="0.35" />
      <circle cx="665" cy="238" r="6.5" fill="#FFFFFF" />
      <circle cx="700" cy="238" r="6.5" fill="#FFFFFF" />
    </g>

    {/* Right Cluster: Temple Gopuram, Vriddhashram & Lalbagh Glass House */}
    <g stroke="#2A2F38" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {/* Right Rain Trees */}
      <path d="M775 245 L775 204" strokeWidth="1.6" />
      <circle cx="775" cy="188" r="19" fill="#1BBF96" fillOpacity="0.85" />
      <path d="M812 245 L812 214" strokeWidth="1.6" />
      <circle cx="812" cy="200" r="14" fill="#1BBF96" fillOpacity="0.65" />

      {/* Temple-Side Annadana Courtyard & Gopuram */}
      <rect x="848" y="176" width="84" height="69" fill="#FFFFFF" />
      <path d="M862 176 L872 138 L908 138 L918 176 Z" fill="#FCF2EC" />
      <path d="M872 138 L879 114 L901 114 L908 138 Z" fill="#FFFFFF" />
      <line x1="890" y1="104" x2="890" y2="114" />
      <circle cx="890" cy="102" r="3" fill="#FBBF24" />
      {/* Pillars */}
      <line x1="864" y1="196" x2="864" y2="245" />
      <line x1="882" y1="196" x2="882" y2="245" />
      <line x1="900" y1="196" x2="900" y2="245" />
      <line x1="918" y1="196" x2="918" y2="245" />
      <rect x="854" y="186" width="72" height="10" fill="#EA6C53" fillOpacity="0.22" />

      {/* Vriddhashram / Community Home */}
      <rect x="942" y="138" width="94" height="107" fill="#FFFFFF" />
      <path d="M936 138 L989 102 L1042 138 Z" fill="#FAF8F4" />
      <rect x="956" y="156" width="18" height="22" fill="#E6F8F3" />
      <rect x="980" y="156" width="18" height="22" fill="#E6F8F3" />
      <rect x="1004" y="156" width="18" height="22" fill="#E6F8F3" />
      <rect x="976" y="204" width="26" height="41" fill="#FCEEE7" />

      {/* Lalbagh Glass House & Apartments Far Right */}
      <path
        d="M1046 245 L1046 184 Q1086 144 1126 184 L1126 245 Z"
        fill="#FFFFFF"
      />
      <path d="M1066 245 L1066 172" strokeOpacity="0.45" />
      <path d="M1086 245 L1086 164" strokeOpacity="0.45" />
      <path d="M1106 245 L1106 172" strokeOpacity="0.45" />
      <line x1="1046" y1="205" x2="1126" y2="205" strokeOpacity="0.45" />
    </g>
  </svg>
);

export const ThaliTwinVignette: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 240 135"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-full h-auto select-none ${className}`}
    aria-hidden="true"
  >
    <ellipse cx="105" cy="96" rx="76" ry="20" fill="#FFFFFF" stroke="#2A2F38" strokeWidth="1.5" />
    <ellipse cx="105" cy="94" rx="64" ry="14" fill="#FAF8F4" stroke="#2A2F38" strokeWidth="1.2" />
    {/* Rice mound */}
    <path d="M62 94 Q80 68 100 94 Z" fill="#FFFFFF" stroke="#2A2F38" strokeWidth="1.4" />
    {/* Dal & Sabzi bowls */}
    <ellipse cx="116" cy="86" rx="14" ry="7" fill="#FBBF24" fillOpacity="0.55" stroke="#2A2F38" strokeWidth="1.4" />
    <ellipse cx="144" cy="92" rx="13" ry="6.5" fill="#1BBF96" fillOpacity="0.35" stroke="#2A2F38" strokeWidth="1.4" />
    {/* Steam wisps */}
    <path d="M78 62 Q73 50 80 40" stroke="#EA6C53" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M116 70 Q122 58 115 48" stroke="#EA6C53" strokeWidth="1.4" strokeLinecap="round" />
    {/* Small IoT Sensor pod */}
    <rect x="184" y="66" width="32" height="44" rx="5" fill="#FFFFFF" stroke="#2A2F38" strokeWidth="1.5" />
    <rect x="190" y="74" width="20" height="14" rx="2" fill="#E6F8F3" stroke="#2A2F38" strokeWidth="1.1" />
    <circle cx="200" cy="99" r="3.5" fill="#1BBF96" stroke="#2A2F38" strokeWidth="1.1" />
    <line x1="20" y1="118" x2="224" y2="118" stroke="#2A2F38" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const AreaPoolVignette: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 240 135"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-full h-auto select-none ${className}`}
    aria-hidden="true"
  >
    {/* Kitchen buildings */}
    <rect x="26" y="42" width="44" height="76" fill="#FFFFFF" stroke="#2A2F38" strokeWidth="1.5" />
    <path d="M22 42 L48 24 L74 42 Z" fill="#FCF2EC" stroke="#2A2F38" strokeWidth="1.5" />
    <rect x="36" y="54" width="10" height="12" stroke="#2A2F38" strokeWidth="1.2" />
    <rect x="52" y="54" width="10" height="12" stroke="#2A2F38" strokeWidth="1.2" />
    <rect x="40" y="90" width="16" height="28" fill="#E6F8F3" stroke="#2A2F38" strokeWidth="1.3" />

    {/* Connecting flow arc */}
    <path
      d="M72 72 C102 72, 108 86, 140 86"
      stroke="#1BBF96"
      strokeWidth="2"
      strokeDasharray="4 4"
      strokeLinecap="round"
    />
    <circle cx="106" cy="79" r="9" fill="#FFFFFF" stroke="#2A2F38" strokeWidth="1.3" />
    <text x="106" y="83" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2A2F38">
      +
    </text>

    {/* Temple Annadana Pavilion */}
    <rect x="142" y="58" width="72" height="60" fill="#FFFFFF" stroke="#2A2F38" strokeWidth="1.5" />
    <path d="M154 58 L164 30 L192 30 L202 58 Z" fill="#FCF2EC" stroke="#2A2F38" strokeWidth="1.5" />
    <line x1="178" y1="20" x2="178" y2="30" stroke="#2A2F38" strokeWidth="1.5" />
    <circle cx="178" cy="18" r="3" fill="#EA6C53" stroke="#2A2F38" strokeWidth="1.2" />
    <line x1="158" y1="74" x2="158" y2="118" stroke="#2A2F38" strokeWidth="1.4" />
    <line x1="178" y1="74" x2="178" y2="118" stroke="#2A2F38" strokeWidth="1.4" />
    <line x1="198" y1="74" x2="198" y2="118" stroke="#2A2F38" strokeWidth="1.4" />
    <line x1="16" y1="118" x2="226" y2="118" stroke="#2A2F38" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const MapScooterVignette: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 240 135"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-full h-auto select-none ${className}`}
    aria-hidden="true"
  >
    {/* Soft map backdrop */}
    <path d="M24 114 Q86 92 128 106 T218 96" stroke="#1BBF96" strokeWidth="2" strokeDasharray="5 4" />
    {/* Map Pin */}
    <path
      d="M66 34 C54 34 45 43 45 55 C45 71 66 88 66 88 C66 88 87 71 87 55 C87 43 78 34 66 34 Z"
      fill="#FFFFFF"
      stroke="#2A2F38"
      strokeWidth="1.5"
    />
    <circle cx="66" cy="54" r="7" fill="#EA6C53" stroke="#2A2F38" strokeWidth="1.3" />
    {/* Tree */}
    <line x1="112" y1="118" x2="112" y2="86" stroke="#2A2F38" strokeWidth="1.5" />
    <circle cx="112" cy="72" r="15" fill="#1BBF96" fillOpacity="0.8" stroke="#2A2F38" strokeWidth="1.4" />
    {/* Delivery Scooter */}
    <circle cx="156" cy="109" r="9" fill="#FFFFFF" stroke="#2A2F38" strokeWidth="1.5" />
    <circle cx="198" cy="109" r="9" fill="#FFFFFF" stroke="#2A2F38" strokeWidth="1.5" />
    <path
      d="M156 109 L168 88 L187 88 L196 109"
      fill="#EA6C53"
      stroke="#2A2F38"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M187 88 L183 72 L192 70" stroke="#2A2F38" strokeWidth="1.5" strokeLinecap="round" />
    <rect x="144" y="75" width="20" height="17" rx="2" fill="#E6F8F3" stroke="#2A2F38" strokeWidth="1.4" />
    <line x1="16" y1="118" x2="226" y2="118" stroke="#2A2F38" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);
