import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

const TEST_PUBLIC = `-----BEGIN PUBLIC KEY-----\n
MIIBITANBgkqhkiG9w0BAQEFAAOCAQ4AMIIBCQKCAQBdUcmnOHfcRATKZqBKf/2V
q5pAHsmVW4bYc3lY6Ms51LRoGJcyF8fV7yO7YiwRNpZNkvsMDEz7b2HBx8vh/KH1
F1lbot58AsjGTTvk69foWi2J/KoazSpkprK3Ifm5GTkSfpc9E5anG8lKZR0516QT
q7ggkEAL/RDq4Hwlb4drrKrFbBthkSHMJ1Iw8AExS54TDqdXgnO+5bWdl4bUMG7x
wTzazPeRuyuW17ANhPQWjrVaagz8jJKfPETpzwVxXwe6fxxPe0zEjj6IocSkxO+w
qSfO+AH65/bU/5j5uUVigm/7VQ3F+zM7YLDYR/CM0VVuK2E1LwhjvBFDnQKRCWhx
AgMBAAE=
\n-----END PUBLIC KEY-----`;

const TEST_PRIVATE = `-----BEGIN RSA PRIVATE KEY-----\n
MIIEogIBAAKCAQBdUcmnOHfcRATKZqBKf/2Vq5pAHsmVW4bYc3lY6Ms51LRoGJcy
F8fV7yO7YiwRNpZNkvsMDEz7b2HBx8vh/KH1F1lbot58AsjGTTvk69foWi2J/Koa
zSpkprK3Ifm5GTkSfpc9E5anG8lKZR0516QTq7ggkEAL/RDq4Hwlb4drrKrFbBth
kSHMJ1Iw8AExS54TDqdXgnO+5bWdl4bUMG7xwTzazPeRuyuW17ANhPQWjrVaagz8
jJKfPETpzwVxXwe6fxxPe0zEjj6IocSkxO+wqSfO+AH65/bU/5j5uUVigm/7VQ3F
+zM7YLDYR/CM0VVuK2E1LwhjvBFDnQKRCWhxAgMBAAECggEASwQzUZyAJe371+TV
1+25oTZ4YjEdpVYVOSzikIlazRtjBwc1i8w4FY8Or1SEzjWOb7/G1fGRdNIdyJPf
HsRiQU7Kw3JS3WezlE2D50t7ncnYL8OPzsm82Xpz0embAKP5EBf5Zdy4T49zqb1M
2DG0MSfqdSrggYKmtdlNkx5rwy7n8Izc5TZ/tXSqfw+DjlBePfWiKVxJQnCqadAL
qnci31dXvp45ZunxT6WSfbuchhpvNGKfhr8F/q7UDEFM9Xl0uu754lDaVA8q/lrX
OmlGzC5rvFri9jzcaeKJ7iRxnudoa3wis/fY74pXdkD34jlApzeyiAiGwwTZ8N3E
K5kS/QKBgQC0vIRsEmpTTxjnIa5HIPr+HXEqovUdEQoWdTeQFHjbhtl6TXGT/NHv
uC1r4xzHpnDlbknMUxo2qIr/CwywhRm0bvosNkFXwG6e52y93z9X7HWJqg5HXM4T
KvjBU4q3gIE4PfwFEj/sLCSH46TzS6QpWlHhk/Hm/SGLohmPQlqCiwKBgQCELibz
OgHPAjerK0Zv8kaBUzqyrBNM4R0YktMDmWDo0Q9x7/dIjweaZNqa/oDKEFOCowdy
T9vek7DgMxl2QizuUV3MKHidML5exo0hr4z7lTxjnFh1x+L+++88re44CGDNcarG
gkL9+rVKmmD7A3fYTABdNA5Tv+2ihUIjFE7McwKBgQCoHedLo8GVZrDyZij3bt0p
vPdEQrqf4/avNy+M7Q4SnZf0JM9uabBaPMa7YVGnANJpB7LLxc1PZG2OmZefJt/n
L4ez0m/rkUsUso46+8uvHHukpzOK+++Qctta8TvKP1VznGytxvEA3XrJkF4iFY1J
DgO2Qei1BWbLvOfrkzwfywKBgCSt0e0oqZvSF7SN+6vQ5TO57s3p5iktRq+s/pU/
GJ9CdDC/0DT4S7nSRr8/5GkuAp57svNLqc2n2is8wtIIJwOy3H5stJuaDRmrqzov
xsWBchKKLhnw79KmAosqELLH0GTyJ9uSBhkIWwpqsIK3Qahp3qf+bANdfQneRK4L
Upp1AoGANcY15L4a5mzTh3wiSkv3LHIWjifho0KMw4H6V9eY/XNK6M6xkKU6BqfQ
YYeDBe9iYAXgBpWAvLwfpAQvqqN1GJMViTOd0Dhka04100+H4kPgfTc6oStI2OX0
sjQCQZEhOScDaCnSNRrwNUCjecDhpbSt3OjbmRbOyGmQMoFUiw4=
\n-----END RSA PRIVATE KEY-----`;

describe('Crypto API (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    process.env.PUBLIC_KEY = TEST_PUBLIC;
    process.env.PRIVATE_KEY = TEST_PRIVATE;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({whitelist: true, transform: true}));
    await app.init();
  });

  afterAll(async () =>{
    await app.close();
  });

  it('/get-encrypt-data', async ()=>{
    const res = await request(app.getHttpServer())
    .post('/get-encrypt-data')
    .send({payload: 'hello'})
    .expect(200);

    expect(res.body.succesful).toBe(true);
    expect(res.body.data.data1).toBeTruthy();
    expect(res.body.data.data2).toBeTruthy();
  });

  it('/get-decrypt-data roundtrip', async ()=>{
    const enc = await request(app.getHttpServer())
    .post('/get-encrypt-data')
    .send({payload: 'roundtrip'})
    .expect(200);

    const dec = await request(app.getHttpServer())
    .post('/get-decrypt-data')
    .send(enc.body.data)
    .expect(200);

    expect(dec.body.succesful).toBe(true);
    expect(dec.body.data.payload).toBe('roundtrip');
  });
});
