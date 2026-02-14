export declare const agentService: {
    create: (formData: FormData) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    checkAvailability: (agentCode: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
