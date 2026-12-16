const deleteContactSegmentSchema = {
  type: "object",
  properties: {
    segment_id: {
      type: "number",
      description: "ID of the contact segment to delete.",
    },
  },
  required: ["segment_id"],
  additionalProperties: false,
};

export default deleteContactSegmentSchema;
