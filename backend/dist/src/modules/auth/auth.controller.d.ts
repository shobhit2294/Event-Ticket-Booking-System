import type { RequestHandler } from 'express';
import type { AuthService } from './auth.service.js';
export declare function registerController(service: AuthService): RequestHandler;
export declare function loginController(service: AuthService): RequestHandler;
