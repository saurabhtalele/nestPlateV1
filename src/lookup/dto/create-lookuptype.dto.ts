import { ApiProperty } from "@nestjs/swagger";
import { CreateLookupDto } from "./create-lookup-dto";


export class CreateLookupTypeDto {


    @ApiProperty({ description: 'The name of a Lookup.' })

    name: string;



    @ApiProperty({ type: [CreateLookupDto] })

    Lookup: CreateLookupDto[];
}
