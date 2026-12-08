import {DOCUMENT} from '@angular/common';
import {ChangeDetectionStrategy, Component, inject, OnInit} from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App implements OnInit {
  private readonly document = inject(DOCUMENT);
  protected readonly prototypeUrl = 'prototype/docs/desktop-20260521d.html?layout=new';

  ngOnInit(): void {
    this.document.defaultView?.location.replace(new URL(this.prototypeUrl, this.document.baseURI));
  }
}
