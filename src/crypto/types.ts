export type ApiErrorCode = string;

export interface EncryptResponse{
    successful: boolean;
    error_code: ApiErrorCode;
    data: null | {data1: string; data2: string};
}

export interface DecryptResponse{
    successful: boolean;
    error_code: ApiErrorCode;
    data: null | {payload: string;};
}