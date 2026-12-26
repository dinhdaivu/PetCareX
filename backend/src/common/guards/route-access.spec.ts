import 'reflect-metadata';
import { ExecutionContext, RequestMethod } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { STAFF_ROLES } from '../decorators/roles.decorator';
import { UserRole } from '../enums/user-role.enum';
import { AppModule } from '../../app.module';

type Controller = new (...args: any[]) => object;
type Handler = (...args: unknown[]) => unknown;

// Routes a signed-in customer may call. Everything else must be for staff.
const CUSTOMER_ROUTES = [/^\/$/, /^\/auth\//, /^\/api\/customer(\/|$)/];
const ADMIN_ONLY_AUTH = /^\/auth\/link-/;

function collectControllers(
  module: unknown,
  seen = new Set<unknown>(),
): Controller[] {
  if (typeof module !== 'function' || seen.has(module)) return [];
  seen.add(module);
  const own = (Reflect.getMetadata('controllers', module) ??
    []) as Controller[];
  const imports = (Reflect.getMetadata('imports', module) ?? []) as unknown[];
  return [
    ...own,
    ...imports.flatMap((imported) => collectControllers(imported, seen)),
  ];
}

const routes = collectControllers(AppModule).flatMap((controller) => {
  const base = Reflect.getMetadata(PATH_METADATA, controller) as string;
  const prototype = controller.prototype as Record<string, Handler>;
  return Object.getOwnPropertyNames(prototype)
    .filter((name) => Reflect.hasMetadata(METHOD_METADATA, prototype[name]))
    .map((name) => {
      const handler = prototype[name];
      const path = Reflect.getMetadata(PATH_METADATA, handler) as string;
      const method = Reflect.getMetadata(
        METHOD_METADATA,
        handler,
      ) as RequestMethod;
      return {
        name: `${RequestMethod[method]} ${`/${base}/${path}`.replace(/\/+/g, '/').replace(/(.)\/$/, '$1')}`,
        controller,
        handler,
      };
    });
});

const guard = new RolesGuard(new Reflector());
const allows = (route: (typeof routes)[number], role: UserRole) =>
  guard.canActivate({
    getHandler: () => route.handler,
    getClass: () => route.controller,
    switchToHttp: () => ({ getRequest: () => ({ user: { role } }) }),
  } as unknown as ExecutionContext);

const isCustomerRoute = (name: string) => {
  const path = name.split(' ')[1];
  return (
    CUSTOMER_ROUTES.some((route) => route.test(path)) &&
    !ADMIN_ONLY_AUTH.test(path)
  );
};

describe('route access', () => {
  it('finds the routes of every module', () => {
    expect(routes.length).toBeGreaterThan(100);
  });

  it.each(routes.map((route) => [route.name, route] as const))(
    '%s',
    (name, route) => {
      expect(allows(route, UserRole.CUSTOMER)).toBe(isCustomerRoute(name));
      expect(STAFF_ROLES.some((role) => allows(route, role))).toBe(true);
    },
  );
});
