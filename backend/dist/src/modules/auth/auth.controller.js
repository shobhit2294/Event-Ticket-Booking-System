export function registerController(service) {
    return async (request, response, next) => {
        try {
            const result = await service.register(request.body);
            response.status(201).json(result);
        }
        catch (error) {
            next(error);
        }
    };
}
export function loginController(service) {
    return async (request, response, next) => {
        try {
            response.json(await service.login(request.body));
        }
        catch (error) {
            next(error);
        }
    };
}
//# sourceMappingURL=auth.controller.js.map