import { Inject, Injectable } from '@nestjs/common';
import { PassportSerializer } from '@nestjs/passport';

@Injectable()
export class SessionSerializer extends PassportSerializer {
  constructor() {
    //console.log('serializadcsdvce User');
    super();
  }
  ///PassportSerializer inial load when app bustatps due to this we cant add anything request scope heare if we want then we need to add moduleref with tanantprsiam and pass request there see yelp

  serializeUser(user: any, done: Function) {
    //console.log('Serializer User');
    done(null, user);
  }

  async deserializeUser(payload: any, done: Function) {
    // console.log('Deserialize User');
    // const user = await this.authService.findUser(payload.id);
    // console.log('Deserialize User');
    // console.log(user);
    return payload ? done(null, payload) : done(null, null);
  }
}
