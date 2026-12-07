import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CryptoOperation } from '../../core/models/kyber.types';

interface EducationalContent {
  title: string;
  subtitle: string;
  concepts: {
    label: string;
    description: string;
    formula?: string;
    importance: 'high' | 'medium' | 'low';
  }[];
  securityNote?: string;
}

@Component({
  selector: 'app-educational-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="edu-panel panel p-4 max-h-[600px] overflow-y-auto">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-bold text-cyan-400 flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
          Educational mode
        </h3>
        <button
          (click)="toggleExpanded()"
          class="text-xs text-slate-400 hover:text-cyan-400 transition-colors"
        >
          {{ isExpanded ? 'Collapse' : 'Expand' }}
        </button>
      </div>

      @if (content) {
      <div class="space-y-4">
        <div class="border-l-4 border-cyan-600 pl-3">
          <h4 class="text-sm font-bold text-white">{{ content.title }}</h4>
          <p class="text-xs text-slate-400 mt-1">{{ content.subtitle }}</p>
        </div>

        @if (isExpanded) {
        <div class="space-y-3">
          @for (concept of content.concepts; track concept.label) {
          <div
            class="concept-card"
            [class.border-emerald-600]="concept.importance === 'high'"
            [class.border-purple-600]="concept.importance === 'medium'"
            [class.border-slate-600]="concept.importance === 'low'"
          >
            <div class="flex items-start gap-2 mb-2">
              @if (concept.importance === 'high') {
              <span class="text-emerald-400 text-xs">⚡</span>
              } @if (concept.importance === 'medium') {
              <span class="text-purple-400 text-xs">●</span>
              }
              <div class="flex-1">
                <div class="text-xs font-bold text-cyan-300">{{ concept.label }}</div>
              </div>
            </div>

            <p class="text-xs text-slate-300 leading-relaxed mb-2">
              {{ concept.description }}
            </p>

            @if (concept.formula) {
            <div class="formula-box">
              <code class="text-xs font-mono text-fuchsia-300">{{ concept.formula }}</code>
            </div>
            }
          </div>
          }
        </div>

        @if (content.securityNote) {
        <div class="security-note">
          <div class="flex items-center gap-2 mb-2">
            <svg
              class="w-4 h-4 text-yellow-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            <span class="text-xs font-bold text-yellow-400">Security note</span>
          </div>
          <p class="text-xs text-slate-300 leading-relaxed">{{ content.securityNote }}</p>
        </div>
        } }
      </div>
      } @else {
      <div class="text-xs text-slate-500 italic text-center py-8">
        Run an operation to view educational content
      </div>
      }
    </div>
  `,
  styles: [
    `
      .edu-panel {
        background: rgba(15, 23, 42, 0.85);
        backdrop-filter: blur(12px);
      }

      .concept-card {
        background: rgba(30, 41, 59, 0.6);
        border-radius: 0.5rem;
        padding: 0.75rem;
        border-left: 2px solid;
        transition: all 0.2s;
      }

      .concept-card:hover {
        background: rgba(30, 41, 59, 0.8);
      }

      .formula-box {
        background: rgba(15, 23, 42, 0.8);
        border-radius: 0.25rem;
        padding: 0.375rem 0.5rem;
        border: 1px solid rgba(51, 65, 85, 0.5);
        margin-top: 0.5rem;
      }

      .security-note {
        background: rgba(113, 63, 18, 0.3);
        border: 1px solid rgba(113, 63, 18, 0.5);
        border-radius: 0.5rem;
        padding: 0.75rem;
      }
    `,
  ],
})
export class EducationalPanelComponent {
  @Input() currentOperation: CryptoOperation | null = null;
  isExpanded = true;

  private educationalContent: Record<CryptoOperation, EducationalContent> = {
    [CryptoOperation.KEY_GENERATION]: {
      title: 'Kyber-512 key generation',
      subtitle: 'Mathematical foundations of key encapsulation',
      concepts: [
        {
          label: 'Polynomial ring R = ℤq[X]/(X^N + 1)',
          description:
            'Kyber operates in the ring of polynomials modulo X^256 + 1 with coefficients in ℤ3329. This cyclotomic ring provides an algebraic structure for efficient cryptographic operations.',
          formula: 'R = ℤ₃₃₂₉[X]/(X²⁵⁶ + 1)',
          importance: 'high',
        },
        {
          label: 'Public matrix A (K×K)',
          description:
            'A matrix of uniformly random polynomials generated from a public seed. Kyber-512 uses K=2, giving a 2×2 matrix.',
          formula: 'A ∈ Rq^(K×K)',
          importance: 'high',
        },
        {
          label: 'Centered binomial distribution (CBD)',
          description:
            'Secrets and errors are sampled from a CBD with parameter η=2. This keeps coefficients small while retaining sufficient entropy for security.',
          formula: 's, e ← CBD(η=2) ⇒ coef ∈ {-2,-1,0,1,2}',
          importance: 'high',
        },
        {
          label: 'Public key t = As + e',
          description:
            'The public key is computed by multiplying matrix A by secret s and adding error e. This construction hides s through the LWE problem.',
          formula: 't = A·s + e ∈ Rq^K',
          importance: 'medium',
        },
      ],
      securityNote:
        'Kyber relies on Module Learning With Errors (Module-LWE), which is believed to resist quantum attacks. NIST places Kyber-512 in security category 1, which uses AES-128 as a benchmark.',
    },
    [CryptoOperation.ENCRYPTION]: {
      title: 'Message encryption',
      subtitle: 'Key encapsulation with the public key',
      concepts: [
        {
          label: 'Message encoding',
          description:
            'The bit m is encoded as the first coefficient of a polynomial: m=0 → 0, m=1 → ⌊q/2⌋ = 1664. This maximizes the distance between the values to tolerate noise.',
          formula: 'encode(m) = m·⌊q/2⌋·(1) ∈ Rq',
          importance: 'high',
        },
        {
          label: 'Random samples r, e₁, e₂',
          description:
            'New noise samples drawn from the CBD introduce fresh randomness for each encryption, ensuring IND-CCA security.',
          formula: 'r, e₁ ← CBD(η), e₂ ← CBD(η)',
          importance: 'medium',
        },
        {
          label: 'Ciphertext component u',
          description:
            'The first ciphertext component is computed as u = A^T·r + e₁. This hides the random vector r using the public matrix A.',
          formula: 'u = Aᵀ·r + e₁ ∈ Rq^K',
          importance: 'high',
        },
        {
          label: 'Ciphertext component v',
          description:
            'The second component carries the encoded message: v = t^T·r + e₂ + encode(m). The inner product with the public key protects the message.',
          formula: 'v = tᵀ·r + e₂ + encode(m) ∈ Rq',
          importance: 'high',
        },
      ],
      securityNote:
        'Under the Module-LWE assumption, the ciphertext (u, v) is indistinguishable from uniform. Each encryption uses fresh noise, ensuring semantic security against quantum adversaries.',
    },
    [CryptoOperation.DECRYPTION]: {
      title: 'Ciphertext decryption',
      subtitle: 'Message recovery with the secret key',
      concepts: [
        {
          label: 'Inner product s^T·u',
          description:
            'The first step computes s^T·u = s^T(A^T·r + e₁), which expands to s^T·A^T·r + s^T·e₁. This term approximates t^T·r because t ≈ As.',
          formula: 'sᵀ·u = sᵀ·Aᵀ·r + sᵀ·e₁',
          importance: 'high',
        },
        {
          label: "Noisy message m' = v - s^T·u",
          description:
            "Subtracting s^T·u from v gives m' = (t^T·r + e₂ + m) - (s^T·A^T·r + s^T·e₁). Because t ≈ As, the main terms cancel, leaving m plus noise.",
          formula: "m' = v - sᵀ·u = encode(m) + total_noise",
          importance: 'high',
        },
        {
          label: 'Decoding threshold',
          description:
            "Compare the coefficient m'[0] with the thresholds ⌊q/4⌋ and ⌊3q/4⌋. A value in [⌊q/4⌋, ⌊3q/4⌋] decodes to 1. All other values decode to 0.",
          formula: "m = 1 if m'[0] ∈ (832, 2496), otherwise 0",
          importance: 'high',
        },
        {
          label: 'Total noise analysis',
          description:
            'The total noise is e_total = e₂ + s^T·e₁ - e^T·r. CBD sampling makes the noise small enough that it is unlikely to cross the decoding thresholds.',
          formula: '||e_total||∞ < ⌊q/4⌋ with probability ≈ 1 - 2^(-128)',
          importance: 'medium',
        },
      ],
      securityNote:
        'The decoding error probability in Kyber-512 is < 2^(-139), ensuring practical correctness. Noise analysis is essential to the security and correctness of the scheme.',
    },
  };

  get content(): EducationalContent | null {
    return this.currentOperation ? this.educationalContent[this.currentOperation] : null;
  }

  toggleExpanded(): void {
    this.isExpanded = !this.isExpanded;
  }
}
