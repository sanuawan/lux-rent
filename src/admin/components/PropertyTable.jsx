import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, Edit, Trash2 } from "lucide-react";

export default function PropertyTable({ filteredProperties, renderStars }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Property</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Host</TableHead>
          <TableHead>Location</TableHead>
          <TableHead>Specs</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Rating</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filteredProperties.map((property) => (
          <TableRow key={property.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <img
                  src={property.image || "/placeholder.svg"}
                  alt={property.title}
                  className="w-12 h-12 rounded object-cover"
                />
                <div>
                  <div className="font-medium">{property.title}</div>
                  <div className="text-sm text-muted-foreground">{property.guests} guests max</div>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <Badge variant="outline">{property.category}</Badge>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={property.host.image || "/placeholder.svg"} />
                  <AvatarFallback>
                    {property.host.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                {property.host.name}
              </div>
            </TableCell>
            <TableCell>{property.location}</TableCell>
            <TableCell>
              <div className="text-sm">
                {property.bedrooms}bd • {property.bathrooms}ba
              </div>
            </TableCell>
            <TableCell className="font-medium">${property.price}/night</TableCell>
            <TableCell>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                {property.rating}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex gap-1">
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:text-destructive bg-transparent"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}