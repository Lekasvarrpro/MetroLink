import { isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, effect, inject, input, signal } from '@angular/core';
import QRCode from 'qrcode';

@Component({
  selector: 'app-qr-code-display',
  standalone: true,
  template: `
    <div class="qr-frame" [style.width.px]="size() + 24" [style.height.px]="size() + 24">
      @if (dataUrl(); as src) {
        <img
          [src]="src"
          [width]="size()"
          [height]="size()"
          [alt]="'Transit QR Pass for ' + token()"
          class="qr-img"
        />
      } @else if (error()) {
        <div class="qr-fallback">QR unavailable</div>
      } @else {
        <div class="ml-skeleton" [style.width.px]="size()" [style.height.px]="size()"></div>
      }
    </div>
  `,
  styles: [
    `
      .qr-frame {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 12px;
        background: #ffffff;
        border: 1px solid var(--ml-border);
        border-radius: 16px;
        box-shadow: var(--ml-shadow-xs);
      }

      .qr-img {
        display: block;
        border-radius: 6px;
      }

      .qr-fallback {
        font-size: 12px;
        color: var(--ml-text-500);
        text-align: center;
      }
    `,
  ],
})
export class QrCodeDisplayComponent {
  readonly token = input.required<string>();
  readonly size = input<number>(176);

  private readonly platformId = inject(PLATFORM_ID);
  readonly dataUrl = signal<string | null>(null);
  readonly error = signal<boolean>(false);

  constructor() {
    effect(() => {
      const value = this.token();
      const targetSize = this.size();

      if (!isPlatformBrowser(this.platformId) || !value) {
        this.dataUrl.set(null);
        return;
      }

      this.error.set(false);
      QRCode.toDataURL(value, {
        width: targetSize,
        margin: 1,
        color: {
          dark: '#0b172a',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'M',
      })
        .then((url) => this.dataUrl.set(url))
        .catch(() => this.error.set(true));
    });
  }
}
