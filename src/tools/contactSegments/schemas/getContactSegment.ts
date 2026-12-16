const getContactSegmentSchema = {
  type: "object",
  properties: {
    segment_id: {
      type: "number",
      description: "ID of the contact segment to fetch.",
    },
  },
  required: ["segment_id"],
  additionalProperties: false,
};

export default getContactSegmentSchema;
