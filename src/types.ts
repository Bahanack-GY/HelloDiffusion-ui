export type FlyerData = {
    phone: string;
    [key: string]: string;
};

export type BulkMessageData = {
    phones: string; // New line separated
    name?: string;
    message: string;
    file?: File;
};
