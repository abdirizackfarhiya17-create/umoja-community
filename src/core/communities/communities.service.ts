import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Community, CreateCommunityDto } from './community.interface';

@Injectable()
export class CommunitiesService {
  private communities: Community[] = [];

  findAll(search?: string): Community[] {
    if (!search || search.trim() === '') {
      return this.communities;
    }

    const term = search.trim().toLowerCase();
    return this.communities.filter((community) =>
      community.name.toLowerCase().includes(term),
    );
  }

  findOne(id: string): Community {
    const community = this.communities.find((item) => item.id === id);
    if (!community) {
      throw new NotFoundException(`Community with ID "${id}" not found`);
    }
    return community;
  }

  create(payload: CreateCommunityDto): Community {
    const newCommunity: Community = {
      id: randomUUID(),
      name: payload.name,
      description: payload.description,
      type: payload.type,
      createdAt: new Date(),
    };

    this.communities.push(newCommunity);
    return newCommunity;
  }
}
