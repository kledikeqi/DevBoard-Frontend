import { Directive, Input, TemplateRef, ViewContainerRef, inject, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';

@Directive({ selector: '[appHasRole]', standalone: true })
export class HasRoleDirective implements OnInit {
  @Input('appHasRole') roles!: string | string[];

  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);
  private auth = inject(AuthService);

  ngOnInit() {
    const user = this.auth.currentUser();
    if (!user) {
      this.viewContainer.clear();
      return;
    }

    const allowedRoles = Array.isArray(this.roles) ? this.roles : [this.roles];
    if (user.role && allowedRoles.includes(user.role)) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    } else {
      this.viewContainer.clear();
    }
  }
}
