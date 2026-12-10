import { ChangeDetectionStrategy, Component } from '@angular/core';

import { BrandMark } from '../../shared/ui/brand-mark';

/**
 * The frame for the signed-out pages (sign in, forgot and reset password): a tarmac brand
 * panel beside the form. On narrow screens the panel becomes a slim header bar.
 *
 * The route map is decoration, hidden from assistive technology; the panel's words are
 * the wordmark and one line about what the desk is for.
 */
@Component({
  selector: 'app-auth-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BrandMark],
  templateUrl: './auth-frame.html',
  styleUrl: './auth-frame.css',
})
export class AuthFrame {}
