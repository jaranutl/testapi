import { Test, TestingModule } from '@nestjs/testing';
import { CryptoController } from './crypto.controller';
import { CryptoService } from './crypto.service';

describe('CryptoController', () => {
  let controller: CryptoController;

  const cryptoMock = {
    encryptHybrid: jest.fn().mockReturnValue({
      data1: 'd1',
      data2: 'd2',
    }),
    decryptHybrid: jest.fn().mockReturnValue('hello'),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CryptoController],
      providers:[
        {provide: CryptoService, useValue: cryptoMock},
      ]
    }).compile();

    controller = module.get<CryptoController>(CryptoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('get-encrypt-data returns envelope', ()=>{
    const res = controller.getEncryptData({payload: 'hello'});
    expect(res.successful).toBe(true);
    expect(res.data?.data1).toBe('d1');
    expect(res.data?.data2).toBe('d2');
  });

  it('get-encrypt-data returns envelope', ()=>{
    const res = controller.getDecryptData({data1:'x', data2:'y'});
    expect(res.successful).toBe(true);
    expect(res.data?.payload).toBe('hello');
  });
});
